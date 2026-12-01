const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const APP_URL =
  process.env.AI_SUPPORT_APP_URL ||
  'https://ai-support-platform-dashboard.onrender.com';

function buildOfflinePage(targetUrl) {
  return `data:text/html;charset=utf-8,${encodeURIComponent(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AI Support Platform — Reconnecting</title>
  <style>
    body { margin: 0; font-family: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #141415; color: #ededed; display: grid; place-items: center; min-height: 100vh; }
    .box { max-width: 420px; padding: 24px; border-radius: 10px; background: #1b1b1d; border: 1px solid rgba(237, 237, 237, 0.1); }
    h1 { margin: 0 0 8px; font-size: 16px; font-weight: 500; }
    p { margin: 0 0 16px; font-size: 14px; color: #a1a1a6; line-height: 1.5; }
    a { display: inline-flex; align-items: center; height: 36px; padding: 0 16px; border-radius: 8px; background: #1d4ed8; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 500; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Unable to reach AI Support Platform</h1>
    <p>Check your internet connection or wait a moment while the cloud instance wakes up.</p>
    <a href="${targetUrl}">Retry connection</a>
  </div>
</body>
</html>`)}`;
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'AI Support Platform',
    backgroundColor: '#141415',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode) => {
    if (errorCode !== -3) {
      void mainWindow.loadURL(buildOfflinePage(APP_URL));
    }
  });

  void mainWindow.loadURL(APP_URL);
}

app.whenReady().then(() => {
  const menu = Menu.buildFromTemplate([
    {
      label: 'App',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
