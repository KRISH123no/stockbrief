const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stockbrief', {
  runAnalysis: () => ipcRenderer.invoke('run-analysis'),
  sendChat: (q) => ipcRenderer.invoke('send-chat', q),
  loadBriefing: () => ipcRenderer.invoke('load-briefing'),
  onBriefingUpdate: (cb) => ipcRenderer.on('briefing-updated', (_, data) => cb(data)),
  onManualPrompt: (cb) => ipcRenderer.on('show-manual-prompt', cb)
});
