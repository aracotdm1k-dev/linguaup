// ─────────────────────────────────────────────────────────────
// /api/auth — akkaunt: GET = kimligimni ayt, POST = register | login | logout.
// Xatolar kod bilan qaytariladi (masalan USERNAME_TAKEN) — brauzer ularni
// tanlangan tilda ko'rsatadi.
// ─────────────────────────────────────────────────────────────
import { hasRedis, redis } from './_lib/redis.js'
import {
  USERNAME_RE, normalizeUsername, validPassword, hashPassword, verifyPassword, burnTime,
  createSession, destroySession, sessionUser, allow, clientIp, getUser,
} from './_lib/accounts.js'

const fail = (res, status, code) => res.status(status).json({ ok: false, error: code })

export default async function handler(req, res) {
  if (!hasRedis()) return fail(res, 503, 'NO_DATABASE')

  try {
    if (req.method === 'GET') {
      const username = await sessionUser(req)
      return res.status(200).json({ ok: true, user: username ? { username } : null })
    }
    if (req.method !== 'POST') return fail(res, 405, 'BAD_REQUEST')

    const { action, password } = req.body ?? {}
    const ip = clientIp(req)

    if (action === 'logout') {
      await destroySession(req, res)
      return res.status(200).json({ ok: true })
    }

    const username = normalizeUsername(req.body?.username)
    if (!USERNAME_RE.test(username)) return fail(res, 400, 'BAD_USERNAME')
    if (!validPassword(password)) return fail(res, 400, 'BAD_PASSWORD')

    if (action === 'register') {
      if (!(await allow(`rl:reg:${ip}`, 5, 3600))) return fail(res, 429, 'RATE_LIMITED')
      const record = { username, hash: await hashPassword(password), createdAt: Date.now() }
      // SET ... NX — faqat kalit yo'q bo'lsa yozadi (ikki kishi bir vaqtda bir xil nom olmasligi uchun)
      const created = await redis('SET', `user:${username}`, JSON.stringify(record), 'NX')
      if (!created) return fail(res, 409, 'USERNAME_TAKEN')
      await createSession(req, res, username)
      return res.status(200).json({ ok: true, user: { username } })
    }

    if (action === 'login') {
      const okIp = await allow(`rl:login:ip:${ip}`, 30, 900)
      const okUser = await allow(`rl:login:user:${username}`, 10, 900)
      if (!okIp || !okUser) return fail(res, 429, 'RATE_LIMITED')
      const user = await getUser(username)
      if (!user) {
        await burnTime(password)
        return fail(res, 401, 'BAD_CREDENTIALS')
      }
      if (!(await verifyPassword(password, user.hash))) return fail(res, 401, 'BAD_CREDENTIALS')
      await createSession(req, res, username)
      return res.status(200).json({ ok: true, user: { username } })
    }

    return fail(res, 400, 'BAD_REQUEST')
  } catch (e) {
    console.error('Auth xatosi', e)
    return fail(res, 500, 'SERVER_ERROR')
  }
}
