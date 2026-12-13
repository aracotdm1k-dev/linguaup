const fs = require('fs');
const path = require('path');
const store = require('./store');

// "DS2038452220006 parol123.pfx" -> name DS2038452220006, password "parol123", STIR 203845222
function parseName(file) {
  const base = path.basename(file).replace(/\.(pfx|p12|eupd)$/i, '');
  const m = base.match(/^(DS\d+)(?:[\s_\-.]+(.+))?$/i);
  const name = m ? m[1].toUpperCase() : base;
  const pw = m && m[2] ? m[2] : '';
  const digits = (name.match(/^DS(\d+)/i) || [])[1] || '';
  return { name, pw, stir: digits.length >= 9 ? digits.slice(0, 9) : '' };
}

function scan() {
  const d = store.get(), dir = d.settings.keysDir;
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => /\.(pfx|p12)$/i.test(f)); } catch { /* folder missing */ }
  const found = files.map(f => path.join(dir, f));
  for (let c = 67; c <= 90; c++) { // other drives: C:\\ ... Z:\\ roots (e.g. D:\\DS3061935550011.pfx)
    const root = String.fromCharCode(c) + ':\\';
    try { for (const f of fs.readdirSync(root)) if (/^DS\d+.*\.(pfx|p12)$/i.test(f)) found.push(path.join(root, f)); } catch { /* no such drive */ }
  }
  for (const full of found) {
    const f = path.basename(full), p = parseName(f);
    let k = d.keys.find(x => x.name === p.name);
    if (!k) { k = { name: p.name, stir: p.stir, company: '', file: full, pw: '', source: '', sigs: [], used: null }; d.keys.push(k); }
    k.file = full;
    if (p.pw && k.source !== 'manual' && store.dec(k.pw) !== p.pw) { k.pw = store.enc(p.pw); k.source = 'file'; k.wrong = false; } // real file name beats OCR
  }
  store.save();
  return d.keys;
}

function copyIn(paths) {
  const dir = store.get().settings.keysDir;
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  for (const p of paths) {
    if (!/\.(pfx|p12)$/i.test(p)) continue;
    const dest = path.join(dir, path.basename(p));
    if (!fs.existsSync(dest)) { fs.copyFileSync(p, dest); n++; }
  }
  scan();
  return n;
}

function publicList() {
  return store.get().keys.map(k => ({
    name: k.name, stir: k.stir, company: k.company, hasPw: !!k.pw, wrong: !!k.wrong, source: k.source, sigs: k.sigs.length, used: k.used
  }));
}

module.exports = { scan, copyIn, publicList };
