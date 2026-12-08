use dotenvy::dotenv;
use ipo_automation_lib::{crypto::encrypt_secret, database::connect_db};

fn required_env(name: &str) -> Result<String, Box<dyn std::error::Error>> {
    std::env::var(name).map_err(|_| format!("{name} is required").into())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();
    let client = connect_db().await?;

    let account_label = required_env("ACCOUNT_LABEL")?;
    let holder_name = required_env("HOLDER_NAME")?;
    let dp_code = required_env("DP_CODE")?;
    let dp_name = required_env("DP_NAME")?;
    let boid = required_env("BOID")?;
    let username = required_env("MEROSHARE_USERNAME")?;
    let password = required_env("MEROSHARE_PASSWORD")?;
    let pin = required_env("TRANSACTION_PIN")?;
    let bank_name = required_env("ASBA_BANK_NAME")?;
    let bank_account_no = required_env("BANK_ACCOUNT_NO")?;
    let crn = required_env("CRN_NUMBER")?;

    let password_enc = encrypt_secret(&password)?;
    let pin_enc = encrypt_secret(&pin)?;

    client
        .execute(
            r#"
            INSERT INTO meroshare_accounts (
                account_label, holder_name, dp_code, dp_name, boid,
                meroshare_username, meroshare_password_enc, transaction_pin_enc,
                asba_bank_name, bank_account_no, crn_number, is_active
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, TRUE)
            ON CONFLICT (boid) DO UPDATE SET
                account_label = EXCLUDED.account_label,
                holder_name = EXCLUDED.holder_name,
                dp_code = EXCLUDED.dp_code,
                dp_name = EXCLUDED.dp_name,
                meroshare_username = EXCLUDED.meroshare_username,
                meroshare_password_enc = EXCLUDED.meroshare_password_enc,
                transaction_pin_enc = EXCLUDED.transaction_pin_enc,
                asba_bank_name = EXCLUDED.asba_bank_name,
                bank_account_no = EXCLUDED.bank_account_no,
                crn_number = EXCLUDED.crn_number,
                is_active = TRUE,
                updated_at = NOW();
            "#,
            &[
                &account_label,
                &holder_name,
                &dp_code,
                &dp_name,
                &boid,
                &username,
                &password_enc,
                &pin_enc,
                &bank_name,
                &bank_account_no,
                &crn,
            ],
        )
        .await?;

    println!("Saved {account_label} ({boid})");
    Ok(())
}
