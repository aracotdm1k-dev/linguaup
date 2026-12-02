// ─────────────────────────────────────────────────────────────
// Sinxronlash: mahalliy ma'lumotni (localStorage) serverdagi nusxa bilan bir xil ushlab turadi.
//
//  • initialSync — dastur ochilganda yoki kirilganda: serverdagi ma'lumotni olib kelish.
//  • Ma'lumot o'zgarsa — 1.5 soniyadan keyin avtomatik serverga yuboriladi (pushNow).
//  • Ikki qurilma bir vaqtda o'zgartirsa (CONFLICT) — ma'lumotlar birlashtiriladi (utils/merge.js).
// ─────────────────────────────────────────────────────────────
import { api } from './apiClient'
import { readJSON, writeJSON, exportSyncable, replaceSyncable, clearAll, onStorageChange } from './storage'
import { mergeData } from '../utils/merge'

const META = 'sync-meta' // { username, version, dirty } — faqat shu qurilmada
const DEBOUNCE_MS = 1500

const getMeta = () => readJSON(META, { username: null, version: 0, dirty: false })
const setMeta = (patch) => writeJSON(META, { ...getMeta(), ...patch })

let timer = null
let running = null

// Interfeys uchun holat ("saqlanmoqda...", "xato")
const status = { state: 'idle', at: null, error: null }
const emit = (patch) => {
  Object.assign(status, patch)
  window.dispatchEvent(new CustomEvent('linguaup:sync', { detail: { ...status } }))
}
export const getSyncStatus = () => ({ ...status })

export const linkedUsername = () => getMeta().username

// ── Serverga yuborish ────────────────────────────────────────
export async function pushNow() {
  clearTimeout(timer)
  if (running) return running // bir vaqtda faqat bitta yuborish
  running = (async () => {
    if (!getMeta().username) return { ok: false, error: 'NOT_LINKED' }
    emit({ state: 'syncing', error: null })
    for (let attempt = 0; attempt < 4; attempt++) {
      const data = exportSyncable()
      const r = await api('/api/sync', { method: 'PUT', body: { data, baseVersion: getMeta().version } })
      if (r.json.ok) {
        setMeta({ version: r.json.version, dirty: false })
        emit({ state: 'idle', at: Date.now() })
        return { ok: true }
      }
      if (r.json.error === 'CONFLICT') {
        // Boshqa qurilma oldinroq yozgan: birlashtiramiz va yana yuboramiz
        replaceSyncable(mergeData(data, r.json.data ?? {}))
        setMeta({ version: r.json.version })
        window.dispatchEvent(new Event('linguaup:progress'))
        continue
      }
      if (r.json.error === 'BUSY') {
        await new Promise((ok) => setTimeout(ok, 400))
        continue
      }
      emit({ state: 'error', error: r.json.error ?? 'SERVER_ERROR' })
      return { ok: false, error: r.json.error }
    }
    emit({ state: 'error', error: 'CONFLICT' })
    return { ok: false, error: 'CONFLICT' }
  })().finally(() => {
    running = null
  })
  return running
}

// ── Ma'lumot o'zgarganda ──────────────────────────────────────
function markDirty() {
  if (!getMeta().dirty) setMeta({ dirty: true })
  clearTimeout(timer)
  timer = setTimeout(pushNow, DEBOUNCE_MS)
}

export function startAutoSync() {
  onStorageChange(markDirty)
  // Sahifa yopilayotganda yoki fonga o'tganda saqlanmagan narsa bo'lsa — yuboramiz
  const onHide = () => document.visibilityState === 'hidden' && getMeta().dirty && getMeta().username && pushNow()
  document.addEventListener('visibilitychange', onHide)
  return () => {
    onStorageChange(null)
    document.removeEventListener('visibilitychange', onHide)
    clearTimeout(timer)
  }
}

// ── Birinchi sinxronlash (kirgandan keyin yoki dastur ochilganda) ──
// Natija: { ok, changed } — changed=true bo'lsa, mahalliy ma'lumot o'zgargan
export async function initialSync(username) {
  emit({ state: 'syncing', error: null })
  let meta = getMeta()

  // Boshqa foydalanuvchining ma'lumoti shu qurilmada qolgan bo'lsa — aralashib ketmasligi uchun tozalaymiz
  if (meta.username && meta.username !== username) {
    clearAll({ silent: true })
    setMeta({ username, version: 0, dirty: false })
    meta = getMeta()
  }

  const r = await api('/api/sync')
  if (!r.json.ok) {
    emit({ state: 'error', error: r.json.error ?? 'SERVER_ERROR' })
    return { ok: false, error: r.json.error }
  }
  const remote = r.json
  const local = exportSyncable()
  let changed = false

  if (remote.data == null) {
    // Serverda hali hech narsa yo'q: mahalliy ma'lumot yuboriladi
    setMeta({ username, version: 0 })
    if (Object.keys(local).length) await pushNow()
    else setMeta({ version: remote.version, dirty: false })
  } else if (meta.username === username && !meta.dirty) {
    // Bu qurilmada o'zgarish yo'q: server yangiroq bo'lsa, uni olamiz (o'chirishlar ham to'g'ri o'tadi)
    if (meta.version !== remote.version) {
      replaceSyncable(remote.data)
      changed = true
    }
    setMeta({ version: remote.version })
  } else {
    // Birinchi ulanish (akkauntdan oldin yig'ilgan natijalar bor) yoki saqlanmagan o'zgarishlar bor: birlashtiramiz
    const merged = mergeData(local, remote.data)
    replaceSyncable(merged)
    changed = true
    setMeta({ username, version: remote.version })
    await pushNow()
  }
  emit({ state: 'idle', at: Date.now() })
  return { ok: true, changed }
}

// Hisobdan chiqish: avval saqlanmaganni yuboramiz, keyin bu qurilmadagi nusxani tozalaymiz
export async function unlink() {
  if (getMeta().dirty) await pushNow()
  clearAll({ silent: true })
}

// "Hamma natijalarni o'chirish" — kirgan bo'lsa, serverdagi nusxa ham tozalanadi
export async function wipeEverywhere() {
  const linked = getMeta().username
  const keep = getMeta()
  clearAll({ silent: true })
  if (linked) {
    setMeta({ username: linked, version: keep.version, dirty: true })
    await pushNow()
  }
}
