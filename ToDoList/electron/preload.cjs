const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('daylight', Object.freeze({
  getVersion: () => ipcRenderer.invoke('app:get-version'),
}));
