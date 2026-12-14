const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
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

const SKIP = /^(windows|program files|program files \(x86\)|programdata|\$recycle\.bin|system volume information|appdata|node_modules|recovery|msocache|perflogs|steamlibrary|steamapps|intel|amd|nvidia|drivers|\.\w+)$/i;
const KEY_RE = /^DS\d+.*\.(pfx|p12)$/i;

// Merge found key files into the saved list (a password in the file name beats anything guessed).
function absorb(found) {
  const d = store.get();
  for (const full of found) {
    const f = path.basename(full), p = parseName(f);
    let k = d.keys.find(x => x.name === p.name);
    if (!k) { k = { name: p.name, stir: p.stir, company: '', file: full, pw: '', source: '', sigs: [], used: null }; d.keys.push(k); }
    k.file = full;
    if (p.pw && k.source !== 'manual' && store.dec(k.pw) !== p.pw) { k.pw = store.enc(p.pw); k.source = 'file'; k.wrong = false; k.verified = false; }
  }
  store.save();
  return d.keys;
}

// Quick: only the configured keys folder.
function scan() {
  const dir = store.get().settings.keysDir;
  let files = [];
  try { files = fs.readdirSync(dir).filter(f => KEY_RE.test(f)).map(f => path.join(dir, f)); } catch { /* folder missing */ }
  return absorb(files);
}

async function walk(dir, depth, out, deadline) {
  if (depth < 0 || Date.now() > deadline) return;
  let ents;
  try { ents = await fsp.readdir(dir, { withFileTypes: true }); } catch { return; }
  const subs = [];
  for (const e of ents) {
    if (e.isFile()) { if (KEY_RE.test(e.name)) out.push(path.join(dir, e.name)); }
    else if (e.isDirectory() && !SKIP.test(e.name)) subs.push(path.join(dir, e.name));
  }
  for (const sd of subs) await walk(sd, depth - 1, out, deadline);
}

// Deep: every drive (C:, D:, ...) and the user's Desktop/Documents/Downloads, in the background, time-boxed.
let scanning = false;
async function scanAll() {
  if (scanning) return store.get().keys;
  scanning = true;
  try {
    const out = [], deadline = Date.now() + 12000, home = os.homedir();
    const roots = [[store.get().settings.keysDir, 4]];
    for (const sub of ['Desktop', 'Documents', 'Downloads', 'OneDrive']) roots.push([path.join(home, sub), 4]);
    for (let c = 67; c <= 90; c++) roots.push([String.fromCharCode(c) + ':\\', c === 67 ? 2 : 4]);
    for (const [r, depth] of roots) await walk(r, depth, out, deadline);
    return absorb([...new Set(out)]);
  } finally { scanning = false; }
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
    name: k.name, stir: k.stir, company: k.company, hasPw: !!k.pw, wrong: !!k.wrong, verified: !!k.verified, source: k.source, sigs: k.sigs.length, used: k.used
  }));
}

module.exports = { scan, scanAll, copyIn, publicList };
