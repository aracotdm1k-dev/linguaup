// Moslashtirish o'yini rekordlari (har bir daraja uchun eng yaxshi vaqt, soniyada)
import { readJSON, writeJSON } from './storage'

const KEY = 'match-best'

export async function getBestTimes() {
  return readJSON(KEY, {})
}

// Yangi rekord bo'lsa saqlaydi va true qaytaradi
export async function saveMatchTime(level, seconds) {
  const best = readJSON(KEY, {})
  const isRecord = best[level] == null || seconds < best[level]
  if (isRecord) writeJSON(KEY, { ...best, [level]: seconds })
  return isRecord
}
