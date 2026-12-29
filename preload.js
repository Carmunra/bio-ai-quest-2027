const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('roadmapAPI', {
  isDesktop: true,
  loadState: () => ipcRenderer.invoke('roadmap:load-state'),
  saveState: (state) => ipcRenderer.invoke('roadmap:save-state', state),
  exportBackup: (payload) => ipcRenderer.invoke('roadmap:export-backup', payload),
  importBackup: () => ipcRenderer.invoke('roadmap:import-backup'),
  openDataFolder: () => ipcRenderer.invoke('roadmap:open-data-folder'),
  getInfo: () => ipcRenderer.invoke('roadmap:get-info'),
});
