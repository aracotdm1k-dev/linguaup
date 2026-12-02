// ─────────────────────────────────────────────────────────────
// /api/sync — foydalanuvchi natijalarini serverda saqlash.
//   GET → { version, data }          (data — localStorage kalitlari: qiymatlar)
//   PUT { data, baseVersion }        — saqlash
//
// Ikki qurilma bir vaqtda yozmasligi uchun "optimistic concurrency":
// brauzer o'zi bilgan versiyani (baseVersion) yuboradi. Server versiyasi boshqacha
// bo'lsa — 409 va server ma'lumoti qaytariladi, brauzer ularni birlashtirib qayta yuboradi.
// ─────────────────────────────────────────────────────────────
import { hasRedis, redis, getJSON, setJSON } from './_lib/redis.js'
import { sessionUser } from './_lib/accounts.js'

const MAX_BYTES = 500_000
const KEY_RE = /^[a-z0-9-]{1,40}$/

const fail = (res, status, code, extra = {}) => res.status(status).json({ ok: false, error: code, ...extra })

function validData(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return false
  for (const [k, v] of Object.entries(d)) if (!KEY_RE.test(k) || typeof v !== 'string') return false
  return JSON.stringify(d).length <= MAX_BYTES
}

export default async function handler(req, res) {
  if (!hasRedis()) return fail(res, 503, 'NO_DATABASE')
  try {
    const username = await sessionUser(req)
    if (!username) return fail(res, 401, 'UNAUTHORIZED')
    const key = `data:${username}`

    if (req.method === 'GET') {
      const rec = await getJSON(key)
      return res.status(200).json({ ok: true, version: rec?.version ?? 0, data: rec?.data ?? null })
    }
    if (req.method !== 'PUT') return fail(res, 405, 'BAD_REQUEST')

    const { data, baseVersion } = req.body ?? {}
    if (!validData(data) || !Number.isFinite(baseVersion)) return fail(res, 400, 'BAD_REQUEST')

    // Qisqa muddatli "qulf": ikkita so'rov bir vaqtda tekshirib-yozishga urinmasligi uchun
    const lock = await redis('SET', `lock:${username}`, '1', 'NX', 'EX', 10)
    if (!lock) return fail(res, 409, 'BUSY')
    try {
      const rec = await getJSON(key)
      const current = rec?.version ?? 0
      if (current !== baseVersion) return fail(res, 409, 'CONFLICT', { version: current, data: rec?.data ?? null })
      const version = Math.max(Date.now(), current + 1)
      await setJSON(key, { version, data })
      return res.status(200).json({ ok: true, version })
    } finally {
      await redis('DEL', `lock:${username}`).catch(() => {})
    }
  } catch (e) {
    console.error('Sync xatosi', e)
    return fail(res, 500, 'SERVER_ERROR')
  }
}
