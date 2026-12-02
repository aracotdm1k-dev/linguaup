// ─────────────────────────────────────────────────────────────
// /api/telegram-setup?key=MAXFIY_SO'Z — botni ulash (bir marta ochiladi).
// Telegram'ga "xabarlarni shu saytning /api/telegram manziliga yubor" deydi
// va bot menyusidagi buyruqlarni o'rnatadi.
// ─────────────────────────────────────────────────────────────
import { tg } from './_lib/telegram.js'

export default async function handler(req, res) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  const missing = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_WEBHOOK_SECRET', 'GEMINI_API_KEY'].filter((k) => !process.env[k])
  if (missing.length) return res.status(500).json({ ok: false, xato: `Vercel'da yo'q: ${missing.join(', ')}` })
  if (req.query?.key !== secret) return res.status(401).json({ ok: false, xato: "key noto'g'ri. Manzil oxiriga ?key=TELEGRAM_WEBHOOK_SECRET qiymatini yozing." })
  if (!/^[A-Za-z0-9_-]{1,256}$/.test(secret)) {
    return res.status(500).json({ ok: false, xato: 'TELEGRAM_WEBHOOK_SECRET faqat harf, raqam, _ va - dan iborat bo\'lishi kerak.' })
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host
  const url = `https://${host}/api/telegram`
  try {
    await tg('setWebhook', { url, secret_token: secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true })
    await tg('setMyCommands', {
      commands: [
        { command: 'reminders', description: 'Eslatmalarim' },
        { command: 'notes', description: 'Eslab qolganlarim' },
        { command: 'new', description: 'Yangi suhbat' },
        { command: 'help', description: 'Yordam' },
        { command: 'id', description: 'Telegram ID' },
      ],
    })
    const me = await tg('getMe', {})
    const tick = `https://${host}/api/reminders-tick?key=${secret}`
    return res.status(200).json({
      ok: true,
      xabar: `Tayyor! @${me.username} endi ${url} orqali ishlaydi. Telegram'da botga /start yozing.`,
      eslatmalar_uchun: `cron-job.org da har 1 daqiqada shu manzilni ochadigan vazifa yarating: ${tick}`,
    })
  } catch (e) {
    return res.status(502).json({ ok: false, xato: e.message })
  }
}
