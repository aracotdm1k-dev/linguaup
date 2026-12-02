// ─────────────────────────────────────────────────────────────
// Upstash Redis (bepul) bilan ishlash — REST API orqali, paketsiz.
// Vercel → Storage → Upstash (Redis) ulanganda KV_REST_API_URL va
// KV_REST_API_TOKEN o'zgaruvchilari avtomatik qo'shiladi.
// Buyruq JSON massiv sifatida yuboriladi: ["SET", "kalit", "qiymat"]
// ─────────────────────────────────────────────────────────────
const URL = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

export const hasRedis = () => Boolean(URL() && TOKEN())

export async function redis(...command) {
  const res = await fetch(URL(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command.map(String)),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) throw new Error(`Redis: ${data.error || res.status}`)
  return data.result
}

// JSON qiymatlar uchun qulay yordamchilar
export const getJSON = async (key) => {
  const raw = await redis('GET', key)
  return raw ? JSON.parse(raw) : null
}
export const setJSON = (key, value, ttlSeconds) =>
  ttlSeconds ? redis('SET', key, JSON.stringify(value), 'EX', ttlSeconds) : redis('SET', key, JSON.stringify(value))
