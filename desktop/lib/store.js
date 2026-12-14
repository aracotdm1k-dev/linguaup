const { app, safeStorage } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULTS = {
  settings: {
    autoFill: true, autoEnter: true, askUnknown: true, autostart: true,
    theme: 'auto', lang: 'uz', keysDir: 'C:\\DSKEYS', autoLock: 0, protectReveal: true,
    dialogTitles: ['Отмена через', 'Cancel in', 'Bekor qilish', 'Введите пароль ключа', 'Внимание']
  },
  keys: [], aliases: {}, pin: null, stats: { date: '', today: 0, total: 0 }, log: []
};

let file, data;
const clone = o => JSON.parse(JSON.stringify(o));

function load() {
  file = path.join(app.getPath('userData'), 'data.json');
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { data = {}; }
  data = { ...clone(DEFAULTS), ...data, settings: { ...DEFAULTS.settings, ...(data.settings || {}) } };
  // drop passwords that older builds guessed from the dialog image (OCR can misread characters)
  for (const k of data.keys) if (k.source === 'file' && !k.file) { k.pw = ''; k.source = ''; }
  data.settings.dialogTitles = DEFAULTS.settings.dialogTitles.slice(); // old builds saved wrong titles
  return data;
}
function save() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
const get = () => data;

// Passwords are encrypted with Windows DPAPI (via Electron safeStorage) — never leave this PC.
function enc(pw) {
  if (!pw) return '';
  return safeStorage.isEncryptionAvailable() ? 'e:' + safeStorage.encryptString(pw).toString('base64') : 'p:' + Buffer.from(pw).toString('base64');
}
function dec(s) {
  if (!s) return '';
  try {
    return s.startsWith('e:') ? safeStorage.decryptString(Buffer.from(s.slice(2), 'base64')) : Buffer.from(s.slice(2), 'base64').toString();
  } catch { return ''; }
}

function hashPin(pin, salt) { return crypto.scryptSync(pin, salt, 32).toString('hex'); }
function setPin(pin) { const salt = crypto.randomBytes(16).toString('hex'); data.pin = { salt, hash: hashPin(pin, salt) }; save(); }
function checkPin(pin) { return !data.pin || hashPin(pin || '', data.pin.salt) === data.pin.hash; }
function clearPin() { data.pin = null; save(); }

function addLog(msg) {
  data.log.unshift({ t: new Date().toISOString(), msg });
  data.log.length = Math.min(data.log.length, 300);
  save();
}
function bump() {
  const today = new Date().toISOString().slice(0, 10);
  if (data.stats.date !== today) { data.stats.date = today; data.stats.today = 0; }
  data.stats.today++; data.stats.total++; save();
}

module.exports = { load, save, get, enc, dec, setPin, checkPin, clearPin, addLog, bump };
