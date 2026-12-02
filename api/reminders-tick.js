// ─────────────────────────────────────────────────────────────
// /api/reminders-tick?key=MAXFIY_SO'Z — vaqti kelgan eslatmalarni yuboradi.
//
// Buni har daqiqada kimdir "chaqirib" turishi kerak. Bepul yo'l:
// cron-job.org saytida har 1 daqiqada shu manzilni ochadigan vazifa yaratish
// (README'da qadam-baqadam yozilgan).
// ─────────────────────────────────────────────────────────────
import { processDue } from './_lib/reminders.js'
import { hasRedis } from './_lib/redis.js'

export default async function handler(req, res) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!secret || req.query?.key !== secret) return res.status(401).json({ ok: false })
  if (!hasRedis()) return res.status(500).json({ ok: false, xato: 'Redis ulanmagan' })
  try {
    const sent = await processDue()
    return res.status(200).json({ ok: true, sent })
  } catch (e) {
    console.error('Tick xatosi', e)
    return res.status(500).json({ ok: false, xato: e.message })
  }
}
