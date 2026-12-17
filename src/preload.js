const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dakota", {
  setClickThrough(enabled) {
    ipcRenderer.send("window:set-click-through", enabled);
  },
  moveWindow(deltaX, deltaY) {
    ipcRenderer.send("window:move", deltaX, deltaY);
  },
  onOpenPhotoPicker(callback) {
    ipcRenderer.on("photo:open-picker", callback);
  },
});
