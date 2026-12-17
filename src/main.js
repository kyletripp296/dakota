const path = require("node:path");
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  nativeImage,
  ipcMain,
  screen,
} = require("electron");

let mainWindow;
let tray;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    x: width - 370,
    y: height - 290,
    width: 320,
    height: 240,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));
  mainWindow.setIgnoreMouseEvents(true, { forward: true });
  mainWindow.setAlwaysOnTop(true, "floating");

  ipcMain.on("window:set-click-through", (_event, enabled) => {
    mainWindow?.setIgnoreMouseEvents(enabled, { forward: true });
  });

  ipcMain.on("window:move", (_event, deltaX, deltaY) => {
    if (!mainWindow) return;
    const position = mainWindow.getPosition();
    mainWindow.setPosition(
      position[0] + Math.round(deltaX),
      position[1] + Math.round(deltaY),
    );
  });

  ipcMain.on("window:toggle-photo-picker", () => {
    mainWindow?.webContents.send("photo:open-picker");
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createTray() {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show Dakota",
      click: () => mainWindow?.show(),
    },
    {
      label: "Hide Dakota",
      click: () => mainWindow?.hide(),
    },
    { type: "separator" },
    {
      label: "Quit",
      click: () => app.quit(),
    },
  ]);
  tray.setToolTip("Dakota");
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
