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