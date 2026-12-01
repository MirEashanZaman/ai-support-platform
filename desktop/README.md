# AI Support Platform — Dedicated Desktop App (`/desktop`)

> **Cross-Platform Electron Desktop Application for Windows (`.exe`), macOS (`.dmg`), and Linux (`.AppImage`)**
> Wraps the live operations console (`https://ai-support-platform-dashboard.onrender.com`) in a hardened native desktop window with an offline reconnect screen and native application menu.

---

## 1. Security Posture

- **`contextIsolation: true`**, **`nodeIntegration: false`**, and **`sandbox: true`** enabled on the `BrowserWindow`.
- External links open safely in the system browser via `shell.openExternal()` (`setWindowOpenHandler`).
- Minimal `preload.js` bridge exposes only `{ isDesktopApp: true, platform }`.

---

## 2. Run Locally

```bash
cd desktop
npm install
npm start
```

To point the desktop app to a local Next.js server instead of the live Render deployment:

```bash
AI_SUPPORT_APP_URL=http://localhost:3000 npm start
```

---

## 3. Build Native Installers

```bash
npm run build:win
npm run build:mac
npm run build:linux
```

Packaged installers (`.exe` NSIS/portable, `.dmg`, `.AppImage`) are written to `desktop/release/`.
