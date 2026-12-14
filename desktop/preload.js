const { contextBridge, ipcRenderer, webUtils } = require('electron');
const inv = (ch) => (...a) => ipcRenderer.invoke(ch, ...a);
contextBridge.exposeInMainWorld('api', {
  state: inv('state'), unlock: inv('unlock'), setting: inv('setting'), rescan: inv('rescan'),
  pickFolder: inv('pickFolder'), openFolder: inv('openFolder'), addKeys: inv('addKeys'),
  dropKeys: files => ipcRenderer.invoke('dropKeys', [...files].map(f => webUtils.getPathForFile(f))),
  setPassword: inv('setPassword'), reveal: inv('reveal'), deleteKey: inv('deleteKey'),
  setPin: inv('setPin'), clearPin: inv('clearPin'), typeNow: inv('typeNow'), selfTest: inv('selfTest'), learn: inv('learn'), openUrl: inv('openUrl'),
  pickerList: inv('picker:list'), pickerCtx: inv('picker:ctx'), askpwInfo: inv('askpw:info'), askpwSubmit: pw => ipcRenderer.send('askpw:submit', pw), pickerChoose: r => ipcRenderer.send('picker:choose', r),
  onState: cb => ipcRenderer.on('state', (_e, s) => cb(s))
});
