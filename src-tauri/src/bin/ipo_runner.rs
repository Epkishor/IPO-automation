use dotenvy::dotenv;
use ipo_automation_lib::{crypto::decrypt_secret, database::connect_db};
use std::{env, time::Duration};
use thirtyfour::prelude::*;
use tokio::time::sleep;
use tokio_postgres::Client;

struct PendingJob {
    run_id: i32,
    applied_kitta: i32,
    company_name: String,
    account_label: String,
    dp_name: String,
    username: String,
    password_enc: String,
    pin_enc: String,
    bank_name: String,
    crn_number: String,
}

async fn fetch_pending_jobs(
    client: &Client,
) -> Result<Vec<PendingJob>, Box<dyn std::error::Error>> {
    let rows = client
        .query(
            r#"
            SELECT
                r.run_id,
                r.applied_kitta,
                i.company_name,
                a.account_label,
                a.dp_name,
                a.meroshare_username,
                a.meroshare_password_enc,
                a.transaction_pin_enc,
                a.asba_bank_name,
                a.crn_number
            FROM ipo_application_runs r
            JOIN ipo_issues i ON i.ipo_id = r.ipo_id
            JOIN meroshare_accounts a ON a.account_id = r.account_id
            WHERE r.submission_status = 'PENDING'
              AND i.status = 'OPEN'
              AND a.is_active = TRUE
            ORDER BY r.run_id ASC;
            "#,
            &[],
        )
        .await?;

    Ok(rows
        .into_iter()
        .map(|row| PendingJob {
            run_id: row.get("run_id"),
            applied_kitta: row.get("applied_kitta"),
            company_name: row.get("company_name"),
            account_label: row.get("account_label"),
            dp_name: row.get("dp_name"),
            username: row.get("meroshare_username"),
            password_enc: row.get("meroshare_password_enc"),
            pin_enc: row.get("transaction_pin_enc"),
            bank_name: row.get("asba_bank_name"),
            crn_number: row.get("crn_number"),
        })
        .collect())
}

async fn update_status(
    client: &Client,
    run_id: i32,
    status: &str,
    app_no: Option<&str>,
    error_message: Option<&str>,
) -> Result<(), Box<dyn std::error::Error>> {
    client
        .execute(
            r#"
            UPDATE ipo_application_runs
            SET submission_status = $1,
                meroshare_app_no = COALESCE($2, meroshare_app_no),
                error_message = $3,
                applied_at = CASE WHEN $1 = 'SUBMITTED' THEN NOW() ELSE applied_at END
            WHERE run_id = $4;
            "#,
            &[&status, &app_no, &error_message, &run_id],
        )
        .await?;
    Ok(())
}

async fn apply_on_meroshare(
    driver: &WebDriver,
    job: &PendingJob,
    password: &str,
    pin: &str,
) -> Result<String, Box<dyn std::error::Error>> {
    driver.goto("https://meroshare.cdsc.com.np/#/login").await?;
    sleep(Duration::from_secs(2)).await;

    let dp_box = driver.find(By::Css(".select2-selection")).await?;
    dp_box.click().await?;
    let dp_search = driver.find(By::Css(".select2-search__field")).await?;
    dp_search.send_keys(&job.dp_name).await?;
    dp_search.send_keys(Key::Enter).await?;

    driver
        .find(By::Css("#username"))
        .await?
        .send_keys(&job.username)
        .await?;
    driver
        .find(By::Css("#password"))
        .await?
        .send_keys(password)
        .await?;
    driver
        .find(By::Css("button[type='submit']"))
        .await?
        .click()
        .await?;
    sleep(Duration::from_secs(3)).await;

    driver.goto("https://meroshare.cdsc.com.np/#/asba").await?;
    sleep(Duration::from_secs(2)).await;

    let xpath = format!(
        "//div[contains(@class,'company-list')][contains(., '{}')]//button[contains(., 'Apply')]",
        job.company_name
    );
    driver.find(By::XPath(&xpath)).await?.click().await?;
    sleep(Duration::from_secs(1)).await;

    driver
        .find(By::Css("#selectBank"))
        .await?
        .send_keys(&job.bank_name)
        .await?;

    let kitta_input = driver.find(By::Css("#appliedKitta")).await?;
    kitta_input.clear().await?;
    kitta_input
        .send_keys(&job.applied_kitta.to_string())
        .await?;

    let crn_input = driver.find(By::Css("#crnNumber")).await?;
    crn_input.clear().await?;
    crn_input.send_keys(&job.crn_number).await?;

    driver.find(By::Css("#disclaimer")).await?.click().await?;
    driver
        .find(By::XPath("//button[contains(., 'Proceed')]"))
        .await?
        .click()
        .await?;
    sleep(Duration::from_secs(1)).await;

    driver
        .find(By::Css("#transactionPIN"))
        .await?
        .send_keys(pin)
        .await?;
    driver
        .find(By::XPath("//button[contains(., 'Apply')]"))
        .await?
        .click()
        .await?;
    sleep(Duration::from_secs(2)).await;

    Ok("SUBMITTED_OK".to_string())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();
    let client = connect_db().await?;
    let jobs = fetch_pending_jobs(&client).await?;

    if jobs.is_empty() {
        println!("No PENDING IPO applications found.");
        return Ok(());
    }

    let webdriver_url =
        env::var("WEBDRIVER_URL").unwrap_or_else(|_| "http://localhost:9515".to_string());
    let capabilities = DesiredCapabilities::chrome();
    let driver = WebDriver::new(&webdriver_url, capabilities).await?;

    for job in jobs {
        println!(
            "Processing {} -> {}...",
            job.account_label, job.company_name
        );
        update_status(&client, job.run_id, "IN_PROGRESS", None, None).await?;

        let outcome = async {
            let password = decrypt_secret(&job.password_enc)?;
            let pin = decrypt_secret(&job.pin_enc)?;
            apply_on_meroshare(&driver, &job, &password, &pin).await
        }
        .await;

        match outcome {
            Ok(application_number) => {
                update_status(
                    &client,
                    job.run_id,
                    "SUBMITTED",
                    Some(&application_number),
                    None,
                )
                .await?;
                println!("  [SUCCESS] {}", job.account_label);
            }
            Err(error) => {
                let message: String = error.to_string().chars().take(500).collect();
                update_status(&client, job.run_id, "FAILED", None, Some(&message)).await?;
                eprintln!("  [FAILED] {}: {message}", job.account_label);
            }
        }

        sleep(Duration::from_secs(3)).await;
    }

    driver.quit().await?;
    Ok(())
}
