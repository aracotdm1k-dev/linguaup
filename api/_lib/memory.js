// ─────────────────────────────────────────────────────────────
// Bot xotirasi: har bir chat uchun oxirgi xabarlar.
//
// Server funksiyalari "unutuvchan" — har so'rovda yangidan ishga tushishi
// mumkin. Doimiy xotira uchun bepul Upstash Redis ulanadi (Vercel →
// Storage → Upstash). Ulanmagan bo'lsa, xotira vaqtincha (bir necha daqiqa)
// funksiya ichida saqlanadi.
// ─────────────────────────────────────────────────────────────
const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const TTL = 60 * 60 * 24 * 7 // 7 kun
const MAX_MESSAGES = 20

const local = new Map() // Redis bo'lmaganda ishlatiladigan vaqtinchalik xotira

// Upstash REST API: buyruq JSON massiv sifatida yuboriladi, masalan ["GET", "kalit"]
async function redis(command) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  })
  if (!res.ok) throw new Error(`Redis ${res.status}`)
  return (await res.json()).result
}

export const hasPersistentMemory = Boolean(URL && TOKEN)

export async function loadHistory(chatId) {
  const key = `tg:history:${chatId}`
  if (!hasPersistentMemory) return local.get(key) ?? []
  try {
    const raw = await redis(['GET', key])
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    console.error('Xotirani o\'qib bo\'lmadi', e.message)
    return []
  }
}

export async function saveHistory(chatId, history) {
  const key = `tg:history:${chatId}`
  const trimmed = history.slice(-MAX_MESSAGES)
  if (!hasPersistentMemory) return void local.set(key, trimmed)
  try {
    await redis(['SET', key, JSON.stringify(trimmed), 'EX', String(TTL)])
  } catch (e) {
    console.error('Xotiraga yozib bo\'lmadi', e.message)
  }
}

export async function clearHistory(chatId) {
  const key = `tg:history:${chatId}`
  local.delete(key)
  if (hasPersistentMemory) await redis(['DEL', key]).catch(() => {})
}
