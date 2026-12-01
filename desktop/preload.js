const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('aiSupportDesktop', {
  isDesktopApp: true,
  platform: process.platform,
});
