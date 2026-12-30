const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Store downloaded binaries & temp files in userData so Program Files stays read-only
process.env.LINKDROP_DATA_DIR = app.getPath('userData');

const { startServer } = require('../server/index');

let mainWindow = null;
let httpServer = null;

async function createWindow() {
  const { server, port } = await startServer(0);
  httpServer = server;

  mainWindow = new BrowserWindow({
    width: 960,
    height: 760,
    minWidth: 460,
    minHeight: 620,
    backgroundColor: '#0a0a0c',
    autoHideMenuBar: true,
    title: 'LinkDrop',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (httpServer) {
    httpServer.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
