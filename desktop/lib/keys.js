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
  for (const f of files) {
    const p = parseName(f);
    let k = d.keys.find(x => x.name === p.name);
    if (!k) { k = { name: p.name, stir: p.stir, company: '', file: path.join(dir, f), pw: '', source: '', sigs: [], used: null }; d.keys.push(k); }
    k.file = path.join(dir, f);
    if (!k.pw && p.pw) { k.pw = store.enc(p.pw); k.source = 'file'; }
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
    name: k.name, stir: k.stir, company: k.company, hasPw: !!k.pw, source: k.source, sigs: k.sigs.length, used: k.used
  }));
}

module.exports = { scan, copyIn, parseName, publicList };
