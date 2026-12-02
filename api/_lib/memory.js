// ─────────────────────────────────────────────────────────────
// Bot xotirasi: har bir chat uchun oxirgi xabarlar.
// Redis ulangan bo'lsa — doimiy (7 kun), bo'lmasa — vaqtincha (funksiya
// "issiq" turgan bir necha daqiqa davomida).
// ─────────────────────────────────────────────────────────────
import { hasRedis, redis, getJSON, setJSON } from './redis.js'

const TTL = 60 * 60 * 24 * 7 // 7 kun
const MAX_MESSAGES = 20
const local = new Map()

export const hasPersistentMemory = () => hasRedis()

export async function loadHistory(chatId) {
  const key = `tg:history:${chatId}`
  if (!hasRedis()) return local.get(key) ?? []
  try {
    return (await getJSON(key)) ?? []
  } catch (e) {
    console.error("Xotirani o'qib bo'lmadi", e.message)
    return []
  }
}

export async function saveHistory(chatId, history) {
  const key = `tg:history:${chatId}`
  const trimmed = history.slice(-MAX_MESSAGES)
  if (!hasRedis()) return void local.set(key, trimmed)
  try {
    await setJSON(key, trimmed, TTL)
  } catch (e) {
    console.error("Xotiraga yozib bo'lmadi", e.message)
  }
}

export async function clearHistory(chatId) {
  const key = `tg:history:${chatId}`
  local.delete(key)
  if (hasRedis()) await redis('DEL', key).catch(() => {})
}
