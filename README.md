# IPO Automation

Desktop application built with Tauri 2, React, TypeScript, and Rust.

## Prerequisites

- Node.js 20.19+ or 22.12+
- Rust (stable) with the MSVC toolchain on Windows
- WebView2 Runtime on Windows
- Tauri platform prerequisites for your operating system:
  <https://v2.tauri.app/start/prerequisites/>

## Development

Install the JavaScript dependencies once:

```powershell
npm install
```

Run the desktop application:

```powershell
npm run tauri dev
```

The React/Vite frontend can also be run in a browser with `npm run dev`.

## Production build

```powershell
npm run tauri build
```

The frontend lives in `frontend/`, and the Tauri/Rust application lives in
`src-tauri/`.

## IPO database and WebDriver configuration

The repository `.env` file contains the database, AES-256-GCM key, and
WebDriver settings. `.env` is intentionally ignored by Git.

To insert or update an account, set the account variables in PowerShell, then
run:

```powershell
$env:ACCOUNT_LABEL="Account_01"
$env:HOLDER_NAME="Full Name"
$env:DP_CODE="11200"
$env:DP_NAME="GLOBAL IME CAPITAL LIMITED (11200)"
$env:BOID="1301120000000001"
$env:MEROSHARE_USERNAME="0000001"
$env:MEROSHARE_PASSWORD="password"
$env:TRANSACTION_PIN="1234"
$env:ASBA_BANK_NAME="Global IME Bank Ltd."
$env:BANK_ACCOUNT_NO="0101010001234"
$env:CRN_NUMBER="CRN12345"
cargo run --manifest-path src-tauri/Cargo.toml --bin add_account
```

Start a matching ChromeDriver on port `9515`, then process pending IPO runs:

```powershell
chromedriver --port=9515
cargo run --manifest-path src-tauri/Cargo.toml --bin ipo_runner
```