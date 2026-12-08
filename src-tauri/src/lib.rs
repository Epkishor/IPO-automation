pub mod crypto;
pub mod database;

#[tauri::command]
fn greet(name: String) -> String {
    format!("Hello, {name}! Your IPO Automation desktop app is connected to Rust.")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("failed to run IPO Automation");
}
