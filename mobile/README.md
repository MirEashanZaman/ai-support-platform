# AI Support Platform — Dedicated Mobile App (`/mobile`)

> **Cross-Platform Capacitor Wrapper for Android (`.apk` / `.aab`) and iOS (`.ipa`)**
> Connects directly over HTTPS (`cleartext: false`) to the live Render operations console (`https://ai-support-platform-dashboard.onrender.com`) with a bundled offline splash shell (`www/index.html`).

---

## 1. Configuration

- **App ID:** `com.aisupportplatform.app`
- **App Name:** `AI Support Platform`
- **Live Server URL:** `https://ai-support-platform-dashboard.onrender.com` (configured in `capacitor.config.json`)
- **Transport Security:** HTTPS-only (`cleartext: false`) with dark graphite native splash background (`#141415`).

---

## 2. Build for Android (Android Studio)

```bash
cd mobile
npm install
npm run add:android
npm run sync
npm run open:android
```

---

## 3. Build for iOS (macOS + Xcode)

```bash
cd mobile
npm install
npm run add:ios
npm run sync
npm run open:ios
```
