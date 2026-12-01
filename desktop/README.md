# AI Support Platform — Dedicated Desktop App (Electron)

Cross-platform desktop wrapper for Windows (`.exe`), macOS (`.dmg`), and Linux (`.AppImage`).

## Run Locally
```bash
cd desktop
npm install
npm start
```

Set `AI_SUPPORT_APP_URL=http://localhost:3000` to point to a local dashboard instead of the live Render URL.

## Build Native Installers
```bash
npm run build:win
npm run build:mac
npm run build:linux
```

Installers are generated in `desktop/release/`.
