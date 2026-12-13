const { contextBridge, ipcRenderer, webUtils } = require('electron');
const inv = (ch) => (...a) => ipcRenderer.invoke(ch, ...a);
contextBridge.exposeInMainWorld('api', {
  state: inv('state'), unlock: inv('unlock'), setting: inv('setting'), rescan: inv('rescan'),
  pickFolder: inv('pickFolder'), openFolder: inv('openFolder'), addKeys: inv('addKeys'),
  dropKeys: files => ipcRenderer.invoke('dropKeys', [...files].map(f => webUtils.getPathForFile(f))),
  setPassword: inv('setPassword'), reveal: inv('reveal'), deleteKey: inv('deleteKey'),
  setPin: inv('setPin'), clearPin: inv('clearPin'), monitorToggle: inv('monitorToggle'), typeNow: inv('typeNow'), learn: inv('learn'), openUrl: inv('openUrl'),
  pickerList: inv('picker:list'), pickerChoose: n => ipcRenderer.send('picker:choose', n),
  onState: cb => ipcRenderer.on('state', (_e, s) => cb(s))
});
