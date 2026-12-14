const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, nativeImage, nativeTheme, Notification } = require('electron');
const path = require('path');
const store = require('./lib/store');
const keys = require('./lib/keys');
const monitor = require('./lib/monitor');

let lastKey = null, lastTyped = 0, learnTarget = null, win, tray, picker, quitting = false, locked = false, idleTimer;
const icon = () => nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon.png'));

app.disableHardwareAcceleration(); // fixes invisible/blank windows on some laptop GPUs
const fs = require('fs');
function crashLog(e) {
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'startup.log'), `${new Date().toISOString()} ${e && e.stack || e}\n`); } catch { /* ignore */ }
}
process.on('uncaughtException', e => { crashLog(e); try { dialog.showErrorBox('E-imzo Avto-parol', String(e && e.message || e)); } catch { /* ignore */ } });
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => showMain());

function showMain() {
  if (!win || win.isDestroyed()) createWindow();
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 940, height: 780, minWidth: 760, minHeight: 620, show: false, backgroundColor: '#0e1311',
    title: 'E-imzo Avto-parol', icon: icon(),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  const hidden = process.argv.includes('--hidden');
  win.once('ready-to-show', () => { if (!hidden) win.show(); });
  if (!hidden) setTimeout(() => { if (win && !win.isDestroyed() && !win.isVisible()) win.show(); }, 3000);
  win.webContents.on('render-process-gone', (_e, d) => crashLog('renderer gone: ' + d.reason));
  win.webContents.on('did-fail-load', (_e, c, m) => crashLog('load failed: ' + c + ' ' + m));
  win.on('close', e => {
    if (quitting) return;
    e.preventDefault(); win.hide();
    new Notification({ title: 'E-imzo Avto-parol', body: "Dastur tray'da ishlashda davom etadi." }).show();
  });
}

function createTray() {
  tray = new Tray(icon().resize({ width: 16, height: 16 }));
  tray.setToolTip('E-imzo Avto-parol');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Ochish', click: showMain },
    { label: 'Monitoringni to\'xtatish / yoqish', click: () => (monitor.active ? monitor.stop() : monitor.start(store.get().settings.dialogTitles)) },
    { type: 'separator' },
    { label: 'Chiqish', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.on('double-click', showMain);
}

function applyAutostart() {
  const s = store.get().settings;
  app.setLoginItemSettings({ openAtLogin: !!s.autostart, args: ['--hidden'] });
}
function applyTheme() { nativeTheme.themeSource = { auto: 'system', light: 'light', dark: 'dark' }[store.get().settings.theme] || 'system'; }

// Deep background scan (all drives) + tell the watcher how many keys exist.
function refreshKeys() {
  return keys.scanAll().then(() => { monitor.setKeyCount(store.get().keys.length); push('state', state()); }).catch(() => {});
}
function push(ch, payload) { if (win && !win.isDestroyed()) win.webContents.send(ch, payload); }
function state() {
  const d = store.get();
  return { settings: d.settings, keys: keys.publicList(), stats: d.stats, hasPin: !!d.pin, locked, monitor: monitor.active, platform: process.platform, version: app.getVersion(), log: d.log.slice(0, 100) };
}

// ---- idle auto-lock ----
function armLock() {
  clearTimeout(idleTimer);
  const m = store.get().settings.autoLock;
  if (m > 0 && store.get().pin) idleTimer = setTimeout(() => { locked = true; push('state', state()); }, m * 60000);
}

// ---- "Qaysi kalit?" picker: the list of ALL keys; one click = type that key's password ----
let pickerCtx = null;
function askWhichKey(ctx = {}) {
  return new Promise(resolve => {
    if (picker && !picker.isDestroyed()) return resolve(null);
    pickerCtx = ctx;
    picker = new BrowserWindow({
      width: 520, height: 520, alwaysOnTop: true, center: true, resizable: false, minimizable: false,
      title: 'Qaysi kalit?', backgroundColor: '#0a0d0c', icon: icon(),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
    });
    picker.setMenuBarVisibility(false);
    picker.loadFile(path.join(__dirname, 'renderer', 'picker.html'));
    picker.show(); picker.focus();
    let done = false;
    const finish = v => { if (done) return; done = true; ipcMain.removeListener('picker:choose', onChoose); resolve(v); if (!picker.isDestroyed()) picker.close(); };
    const onChoose = (_e, r) => finish(r && r.name ? r : null);
    ipcMain.on('picker:choose', onChoose);
    picker.on('closed', () => finish(null));
  });
}
ipcMain.handle('picker:list', () => keys.publicList().map(k => ({ name: k.name, stir: k.stir, hasPw: k.hasPw, wrong: k.wrong })));
ipcMain.handle('picker:ctx', () => ({ ...(pickerCtx || {}), lang: store.get().settings.lang }));

function signature(w) { return (w.title.replace(/\d+/g, '#') + '|' + (w.text || '')).replace(/\s+/g, ' ').slice(0, 400); }

function markWrong(key) {
  if (key.wrong) return;
  key.wrong = true; key.verified = false; store.save(); store.addLog(`Parol noto'g'ri: ${key.name}`);
  push('state', state());
}

// Small window: asks for the right password once (wrong or never saved); never captures keystrokes elsewhere.
let askWin = null, askCtx = null;
function askPassword(key, reason) {
  return new Promise(resolve => {
    if (askWin && !askWin.isDestroyed()) return resolve(null);
    askCtx = { name: key.name, reason, lang: store.get().settings.lang };
    askWin = new BrowserWindow({
      width: 460, height: 320, alwaysOnTop: true, center: true, resizable: false, minimizable: false,
      title: 'E-imzo Avto-parol', backgroundColor: '#0b100e', icon: icon(),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
    });
    askWin.setMenuBarVisibility(false);
    askWin.loadFile(path.join(__dirname, 'renderer', 'askpw.html'));
    askWin.show(); askWin.focus();
    let done = false;
    const finish = v => { if (done) return; done = true; ipcMain.removeListener('askpw:submit', onSubmit); resolve(v); if (!askWin.isDestroyed()) askWin.close(); };
    const onSubmit = (_e, pw) => finish(pw || null);
    ipcMain.on('askpw:submit', onSubmit);
    askWin.on('closed', () => finish(null));
  });
}
ipcMain.handle('askpw:info', () => askCtx);

const NAME_RE = /DS\d{9,}(?:\s*[\s_\-.]\s*([^\s\\\/]+?))?\s*\.pfx/i;
const PATH_RE = /[A-Za-z]:\\[^\r\n]*?DS\d{9,}[^\\\/\r\n]*?\.(?:pfx|p12)/i;
const notify = body => new Notification({ title: 'E-imzo Avto-parol', body }).show();

async function onDialog(w) {
  const d = store.get(), s = d.settings;
  if (!s.autoFill) return;
  // E-IMZO error box: "keystore password was incorrect" -> flag the key, never retype it
  if (/Внимание/i.test(w.title)) {
    const txt = (w.text || '').trim();
    if (lastKey && Date.now() - lastTyped < 15000 && (!txt || /неправильный пароль|password was incorrect/i.test(txt))) markWrong(lastKey);
    return;
  }
  const text = w.text || '';
  const hasText = /DS\d{9}/i.test(text);
  const sig = signature(w);
  store.addLog(`Oyna topildi: "${w.title}" (matn: ${text.length} belgi) «${text.replace(/\d{4,}/g, m => m.slice(0, 3) + '…').slice(0, 140)}»`);

  // 1) the dialog shows the key path: a real file on disk gives the exact name and password (OCR can misread)
  const pathM = text.match(PATH_RE);
  if (pathM) { try { if (fs.existsSync(pathM[0])) keys.addFile(pathM[0]); } catch { /* ignore */ } }
  const pm = text.match(NAME_RE), nm = pm ? (pm[0].match(/^DS\d+/i) || [])[0].toUpperCase() : null;

  let key = learnTarget && d.keys.find(k => k.name === learnTarget);
  if (key) { if (hasText) key.sigs.push(sig); store.save(); learnTarget = null; push('state', state()); }
  if (!key && nm) key = d.keys.find(k => k.name === nm) || d.keys.find(k => k.name === (d.aliases || {})[nm]);
  if (!key && nm) { await keys.scanAll(() => push('state', state())); key = d.keys.find(k => k.name === nm); } // key was just placed: find it now
  if (!key && nm && pm[1]) { // last resort: password as read from the picture
    key = { name: nm, stir: nm.slice(2, 11), company: '', file: '', pw: store.enc(pm[1]), source: 'ocr', sigs: [], used: null };
    d.keys.push(key); store.save();
  }
  if (!key) key = d.keys.find(k => (`${w.title} ${text}`.toUpperCase().includes(k.name.toUpperCase())) || (k.stir && text.includes(k.stir)) || (hasText && k.sigs.includes(sig)));
  if (!key && !hasText) { // OCR failed: the key E-IMZO just opened has a fresh access time
    const fresh = d.keys.filter(k => { try { return k.file && Date.now() - fs.statSync(k.file).atimeMs < 30000; } catch { return false; } });
    if (fresh.length === 1) key = fresh[0];
  }
  if (!key && !hasText && d.keys.length === 1) key = d.keys[0]; // only one key on this PC: no need to ask

  // E-IMZO asked again right after we typed: that password was not accepted - never retype it
  if (key && lastKey === key && Date.now() - lastTyped < 20000) markWrong(key);

  // unknown key, or its password was rejected: show the list of ALL keys, one click types that key's password
  if ((!key && s.askUnknown) || (key && (key.wrong || !key.pw))) {
    const r = await askWhichKey({ reason: key ? (key.wrong ? 'wrong' : 'missing') : 'unknown', suggest: key && key.name });
    if (!r) return;
    const k = d.keys.find(x => x.name.toUpperCase() === r.name.toUpperCase());
    if (!k) return;
    if (nm && k.name !== nm) { d.aliases = { ...(d.aliases || {}), [nm]: k.name }; } // remember: this OCR reading means this key
    if (hasText && !k.sigs.includes(sig)) k.sigs.push(sig);
    key = k;
    if (r.manual) { // optional: type the password by hand once
      const npw = await askPassword(key, key.wrong ? 'wrong' : 'missing');
      if (!npw) return;
      key.pw = store.enc(npw); key.source = 'manual'; key.wrong = false; key.verified = false;
    } else if (key.wrong) { key.wrong = false; key.verified = false; } // user chose it again on purpose: one more try
    store.save();
  }
  if (!key) { notify('Parol oynasi topildi, lekin kalit aniqlanmadi.'); return; }
  if (!key.pw) { notify(`${key.name}: parol yo'q. Fayl nomini «${key.name} PAROL.pfx» qiling.`); return; }
  const pw = store.dec(key.pw);
  if (!pw) return;
  const ok = await monitor.type(w.hwnd, pw, s.autoEnter);
  if (ok) {
    notify(`Parol kiritildi: ${key.name}`);
    lastKey = key; lastTyped = Date.now(); const t0 = lastTyped;
    setTimeout(() => { if (lastKey === key && lastTyped === t0 && !key.wrong && !key.verified) { key.verified = true; store.save(); push('state', state()); } }, 7000);
    key.used = new Date().toISOString(); store.bump(); store.addLog(`Parol kiritildi: ${key.name}`); push('state', state());
  }
}

// ---- IPC ----
const guard = fn => (_e, ...a) => { armLock(); return fn(...a); };
ipcMain.handle('state', guard(() => state()));
ipcMain.handle('unlock', (_e, pin) => { if (store.checkPin(pin)) { locked = false; armLock(); return { ok: true, state: state() }; } return { ok: false }; });
ipcMain.handle('setting', guard((k, v) => {
  store.get().settings[k] = v; store.save();
  if (k === 'autostart') applyAutostart();
  if (k === 'theme') applyTheme();
  if (k === 'autoLock') armLock();
  if (k === 'keysDir') keys.scan();
  return state();
}));
ipcMain.handle('rescan', guard(async () => { await refreshKeys(); return state(); }));
ipcMain.handle('pickFolder', guard(async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
  if (!r.canceled) { store.get().settings.keysDir = r.filePaths[0]; store.save(); keys.scan(); }
  return state();
}));
ipcMain.handle('openFolder', guard(() => shell.openPath(store.get().settings.keysDir)));
ipcMain.handle('addKeys', guard(async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'], filters: [{ name: 'E-IMZO kalit', extensions: ['pfx', 'p12'] }] });
  if (!r.canceled) keys.copyIn(r.filePaths);
  return state();
}));
ipcMain.handle('dropKeys', guard(paths => { keys.copyIn(paths); return state(); }));
ipcMain.handle('setPassword', guard((name, pw) => {
  const k = store.get().keys.find(x => x.name === name);
  if (k) { k.pw = store.enc(pw); k.source = 'manual'; k.wrong = false; store.save(); store.addLog(`Parol o'zgartirildi: ${name}`); }
  return state();
}));
ipcMain.handle('reveal', guard((name, pin) => {
  const d = store.get();
  if (d.pin && d.settings.protectReveal && !store.checkPin(pin)) return null;
  const k = d.keys.find(x => x.name === name);
  return k ? store.dec(k.pw) : null;
}));
ipcMain.handle('deleteKey', guard(name => {
  const d = store.get(); d.keys = d.keys.filter(k => k.name !== name); store.save(); store.addLog(`O'chirildi: ${name}`); return state();
}));
ipcMain.handle('setPin', guard(pin => { store.setPin(pin); return state(); }));
ipcMain.handle('clearPin', guard(pin => { if (!store.checkPin(pin)) return null; store.clearPin(); return state(); }));
ipcMain.handle('selfTest', guard(() => monitor.selfTest()));
ipcMain.handle('learn', guard(n => { learnTarget = n; }));
ipcMain.handle('typeNow', guard(async n => {
  const k = store.get().keys.find(x => x.name === n); if (!k) return;
  await new Promise(r => setTimeout(r, 3000));
  const ok = await monitor.type(0, store.dec(k.pw), false);
  if (ok) { store.bump(); store.addLog(`Qo'lda kiritildi: ${n}`); push('state', state()); }
}));
ipcMain.handle('openUrl', (_e, u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); });

app.whenReady().then(() => {
  store.load(); applyTheme(); applyAutostart(); keys.scan(); monitor.setKeyCount(store.get().keys.length);
  createWindow(); createTray();
  monitor.on('window', onDialog);
  monitor.on('log', m => store.addLog(m));
  monitor.on('state', () => push('state', state()));
  monitor.start(store.get().settings.dialogTitles);
  refreshKeys(); setInterval(refreshKeys, 60000);
  win.on('focus', refreshKeys);
  armLock();
});
app.on('before-quit', () => { quitting = true; monitor.stop(); });
app.on('window-all-closed', e => e.preventDefault());
