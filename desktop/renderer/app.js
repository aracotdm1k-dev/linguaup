const $ = s => document.querySelector(s);
let S = null, tab = 'keys', filter = 'all', q = '', sel = null, L = I18N.uz;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const t = k => L[k] ?? k;

function ask(title, { type = 'password', ok = t('save') } = {}) {
  return new Promise(res => {
    const m = $('#modal'); m.hidden = false;
    m.innerHTML = `<div class="dlg"><b>${esc(title)}</b><input id="mi" type="${type}" autofocus><div class="acts"><button class="b" id="mc">${t('cancel')}</button><button class="b g" id="mo">${ok}</button></div></div>`;
    const done = v => { m.hidden = true; m.innerHTML = ''; res(v); };
    $('#mi').focus();
    $('#mo').onclick = () => done($('#mi').value);
    $('#mc').onclick = () => done(null);
    $('#mi').onkeydown = e => { if (e.key === 'Enter') done($('#mi').value); if (e.key === 'Escape') done(null); };
  });
}
function info(title, html) {
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div class="dlg"><b>${esc(title)}</b>${html}<div class="acts"><button class="b g" id="mo">${t('close')}</button></div></div>`;
  $('#mo').onclick = () => { m.hidden = true; m.innerHTML = ''; };
}
const setting = async (k, v) => { S = await api.setting(k, v); render(); };

function render() {
  if (!S) return;
  L = I18N[S.settings.lang] || I18N.uz;
  document.documentElement.dataset.t = S.settings.theme === 'light' ? 'light' : (S.settings.theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  $('#sub').textContent = t('sub'); $('#lang').value = S.settings.lang; $('#dropTxt').textContent = t('dropHint');
  if (S.locked) return renderLock();
  $('#tabs').hidden = false;
  $('#tabs').innerHTML = [['keys', 'tabKeys'], ['set', 'tabSettings'], ['sec', 'tabSecurity']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${t(l)}</button>`).join('');
  $('#tabs').onclick = e => { const k = e.target.dataset.t; if (k) { tab = k; render(); } };
  ({ keys: viewKeys, set: viewSettings, sec: viewSecurity })[tab]();
}

function renderLock() {
  $('#tabs').hidden = true;
  $('#view').innerHTML = `<div class="lock"><h2>${t('locked')}</h2><input id="pin" type="password" placeholder="${t('pinPrompt')}" autofocus><div class="err" id="err"></div><button class="b g" id="go">${t('unlock')}</button></div>`;
  const go = async () => { const r = await api.unlock($('#pin').value); if (r.ok) { S = r.state; render(); } else $('#err').textContent = t('wrong'); };
  $('#go').onclick = go; $('#pin').onkeydown = e => e.key === 'Enter' && go(); $('#pin').focus();
}

function viewKeys() {
  const keys = S.keys, noPw = keys.filter(k => !k.hasPw), untr = keys.filter(k => !k.sigs);
  let list = keys.filter(k => filter === 'all' || (filter === 'nopw' && !k.hasPw) || (filter === 'untr' && !k.sigs));
  const ql = q.trim().toUpperCase(); if (ql) list = list.filter(k => k.name.toUpperCase().includes(ql) || (k.stir || '').includes(ql) || (k.company || '').toUpperCase().includes(ql));
  const mon = S.monitor, bad = keys.filter(k => !k.hasPw || k.wrong).length;
  const heroState = !mon ? 'off' : bad ? 'warn' : 'ok';
  const heroTitle = !mon ? (S.platform === 'win32' ? t('monOff') : t('winOnly')) : bad ? t('heroNeed')(bad) : t('heroOk');
  const heroSub = !mon ? t('heroOffSub') : bad ? t('heroNeedSub') : t('heroOkSub');
  $('#view').innerHTML = `
  <div class="hero ${heroState}">
    <div class="orb"><span></span></div>
    <div class="hero-t"><b>${heroTitle}</b><small>${heroSub}</small></div>
    <div class="chips"><div><b>${S.stats.today}</b><i>${t('chToday')}</i></div><div><b>${S.stats.total}</b><i>${t('chTotal')}</i></div><div><b>${keys.length}</b><i>${t('chKeys')}</i></div></div>
    <button class="b g" id="mt">${t('enterNow')}</button>
  </div>
  <div class="bar"><input id="q" placeholder="" value="${esc(q)}"><button class="b" id="rs">⌕ ${t('search')}</button></div>
  <div class="pills">
    <button class="pill ${filter === 'all' ? 'on' : ''}" data-f="all">${t('all')} (${keys.length})</button>
    <button class="pill ${filter === 'nopw' ? 'on' : ''}" data-f="nopw">${t('noPw')} (${noPw.length})</button>
    <button class="pill ${filter === 'untr' ? 'on' : ''}" data-f="untr">${t('unused')} (${untr.length})</button>
  </div>
  <div class="tbl"><table><thead><tr><th>${t('cName')}<th>${t('cCompany')}<th>${t('cStir')}<th>${t('cState')}<th>${t('cTerm')}<th>${t('cSrc')}<th>${t('cLearn')}</tr></thead><tbody>
  ${list.map(k => `<tr data-n="${esc(k.name)}" class="${sel === k.name ? 'sel' : ''}"><td class="n">${esc(k.name)}<td>${esc(k.company)}<td>${esc(k.stir)}<td><span class="chip ${k.hasPw && !k.wrong ? 'ok' : 'bad'}">${k.wrong ? t('pwWrong') : k.hasPw ? (k.verified ? '✓ ' : '') + t('pwReady') : t('pwNone')}</span><td><td>${k.source === 'file' ? t('srcFile') : k.source === 'manual' ? t('srcManual') : k.source === 'ocr' ? 'OCR' : t('srcNone')}<td>${k.sigs ? '✓' : '—'}</tr>`).join('')}
  </tbody></table>${list.length ? '' : `<div class="empty"><b>${t('emptyT')}</b><span>${t('emptyS')}</span></div>`}</div>
  <div class="acts"><button class="b g" id="ad">${t('add')}</button><button class="b" id="sp">${t('setPw')}</button><button class="b" id="sh">${t('show')}</button><button class="b" id="cp">${t('copy')}</button><button class="b" id="ln">${t('learn')}</button><button class="b r del" id="dl">${t('del')}</button></div>`;
  $('#mt').onclick = async () => { if (!sel) return info(t('enterNow'), `<div class="note">${t('pickFirst')}</div>`); info(t('enterNow'), `<div class="note">${t('typeHint')}</div>`); api.typeNow(sel); };
  $('#q').oninput = e => { q = e.target.value; const p = e.target.selectionStart; viewKeys(); $('#q').focus(); $('#q').setSelectionRange(p, p); };
  $('#rs').onclick = async () => { S = await api.rescan(); render(); };
  document.querySelectorAll('.pill').forEach(b => b.onclick = () => { filter = b.dataset.f; render(); });
  document.querySelectorAll('tbody tr').forEach(r => { r.onclick = () => { sel = r.dataset.n; render(); }; r.ondblclick = () => $('#sp').click(); });
  $('#ad').onclick = async () => { S = await api.addKeys(); render(); };
  $('#sp').onclick = async () => { if (!sel) return; const v = await ask(`${t('newPw')} — ${sel}`); if (v) { S = await api.setPassword(sel, v); render(); } };
  const reveal = async () => {
    if (!sel) return null; let pin = '';
    if (S.hasPin && S.settings.protectReveal) { pin = await ask(t('pinPrompt')); if (pin === null) return null; }
    const pw = await api.reveal(sel, pin); if (pw === null) { info(t('wrong'), ''); return null; } return pw;
  };
  $('#sh').onclick = async () => { const pw = await reveal(); if (pw !== null) info(sel, `<input readonly value="${esc(pw)}" onfocus="this.select()">`); };
  $('#cp').onclick = async () => { const pw = await reveal(); if (pw) navigator.clipboard.writeText(pw); };
  $('#ln').onclick = async () => { if (!sel) return; await api.learn(sel); info(t('learn'), `<div class="note">${t('learnHint')}</div>`); };
  $('#dl').onclick = async () => { if (sel) { S = await api.deleteKey(sel); sel = null; render(); } };
}

const tg = (k, label, desc) => `<div class="row"><span class="lbl">${label}${desc ? `<small>${desc}</small>` : ''}</span><button class="tg ${S.settings[k] ? 'on' : ''}" data-k="${k}"></button></div>`;
function bindToggles() { document.querySelectorAll('.tg').forEach(b => b.onclick = () => setting(b.dataset.k, !S.settings[b.dataset.k])); }

function viewSettings() {
  const s = S.settings;
  $('#view').innerHTML = `
  <div class="sec">${t('secAuto')}</div><div class="card">${tg('autoFill', t('fill'), t('dFill'))}${tg('autoEnter', t('enter'), t('dEnter'))}${tg('askUnknown', t('ask'), t('dAsk'))}</div>
  <div class="sec">${t('secSys')}</div><div class="card">${tg('autostart', t('autostart'), t('dAuto'))}</div>
  <div class="sec">${t('secView')}</div><div class="card"><div class="seg">${[['auto', 'themeAuto'], ['light', 'themeLight'], ['dark', 'themeDark']].map(([v, l]) => `<button class="b ${s.theme === v ? 'on g' : ''}" data-th="${v}">${t(l)}</button>`).join('')}</div></div>
  <div class="sec">${t('secDir')}</div><div class="card"><div class="rowp"><input id="dir" value="${esc(s.keysDir)}"><button class="b" id="ch">${t('choose')}</button><button class="b" id="od">${t('openDir')}</button><button class="b g" id="ap">${t('rescan')}</button></div><div class="note">${t('dirNote')}</div></div>
  <div class="seg" style="margin-top:2px"><button class="b" id="jr">${t('journal')}</button><button class="b" id="tm">${t('terms')}</button><button class="b" id="dg">${t('diag')}</button><button class="b" id="up">${t('update')} (v${S.version})</button></div>
  <div class="note" style="color:var(--g);background:#10331f;border-radius:6px;padding:10px 12px">${t('secure100')}</div>`;
  bindToggles();
  $('#jr').onclick = () => info(t('log'), `<div class="logbox">${S.log.map(l => `<div>${new Date(l.t).toLocaleString()} — ${esc(l.msg)}</div>`).join('') || '—'}</div>`);
  $('#dg').onclick = async () => { info(t('diag'), `<pre class="logbox" id="dgout">…</pre>`); $('#dgout').textContent = `v${S.version} · ${S.platform}\n` + await api.selfTest(); };
  $('#tm').onclick = () => info(t('terms'), `<div class="logbox">${t('termsText')}</div>`);
  $('#up').onclick = () => { api.openUrl('https://github.com/aracotdm1k-dev/linguaup/releases/tag/desktop-latest'); };
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => setting('theme', b.dataset.th));
  $('#ch').onclick = async () => { S = await api.pickFolder(); render(); };
  $('#od').onclick = () => api.openFolder();
  $('#ap').onclick = () => setting('keysDir', $('#dir').value.trim());
}

function viewSecurity() {
  const s = S.settings;
  $('#view').innerHTML = `
  <div class="sec">${t('secPin')}</div><div class="card"><div class="note">${t('pinNote')}</div><b>${S.hasPin ? t('pinOn') : t('pinOff')}</b>
    <div class="seg"><button class="b g" id="ps">${t('pinSet')}</button><button class="b r" id="pc" ${S.hasPin ? '' : 'disabled'}>${t('pinClear')}</button></div></div>
  <div class="sec">${t('secLock')}</div><div class="card"><div class="note">${t('lockNote')}</div><div class="seg">${[0, 5, 15, 30].map(m => `<button class="b ${s.autoLock === m ? 'on g' : ''}" data-m="${m}">${m ? `${m} ${t('min')}` : t('off')}</button>`).join('')}</div></div>
  <div class="sec">${t('secProtect')}</div><div class="card">${tg('protectReveal', t('protect'))}<div class="note">${t('protectNote')}</div></div>`;
  bindToggles();
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setting('autoLock', +b.dataset.m));
  $('#ps').onclick = async () => { const v = await ask(t('newPin')); if (v) { S = await api.setPin(v); render(); } };
  $('#pc').onclick = async () => { const v = await ask(t('pinPrompt')); if (v !== null) { const r = await api.clearPin(v); if (r) { S = r; render(); } else info(t('wrong'), ''); } };
}

$('#help').onclick = () => info('?', `<div class="note">${t('how')}</div><div class="note">${t('dirNote')}</div>`);
$('#lang').onchange = e => setting('lang', e.target.value);
let dragN = 0;
addEventListener('dragenter', e => { e.preventDefault(); dragN++; $('#drop').classList.add('on'); });
addEventListener('dragleave', () => { if (--dragN <= 0) { dragN = 0; $('#drop').classList.remove('on'); } });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => { e.preventDefault(); dragN = 0; $('#drop').classList.remove('on'); if (e.dataTransfer.files.length) { S = await api.dropKeys(e.dataTransfer.files); render(); } });
api.onState(s => { S = s; render(); });
api.state().then(s => { S = s; render(); });
