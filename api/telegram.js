// ─────────────────────────────────────────────────────────────
// /api/telegram — shaxsiy AI yordamchi Telegram boti (webhook).
//
// Telegram har bir yangi xabarni shu manzilga POST qiladi. Biz Gemini'dan
// javob olib, uni Telegram'ga qaytarib yuboramiz.
//
// Kerakli muhit o'zgaruvchilari (Vercel → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN       — @BotFather bergan token
//   TELEGRAM_WEBHOOK_SECRET  — o'zingiz o'ylab topgan maxfiy so'z (faqat harf, raqam, _ va -)
//   ALLOWED_USER_IDS         — botdan foydalanishi mumkin bo'lganlar ID si (vergul bilan)
//   GEMINI_API_KEY           — LinguaUp'dagi bilan bir xil
// ─────────────────────────────────────────────────────────────
import { generate } from './_lib/gemini.js'
import { AiError } from './_lib/errors.js'
import { sendText, typing, downloadFile } from './_lib/telegram.js'
import { loadHistory, saveHistory, clearHistory, hasPersistentMemory } from './_lib/memory.js'

const SYSTEM = `You are a personal AI assistant in Telegram for a teenage junior frontend developer from Uzbekistan who is learning React, JavaScript and English (preparing for IELTS).
- Reply in the language the user writes in (usually Uzbek in Latin script; English if they write English).
- Be friendly, clear and concise. Explain programming the way a patient mentor would, with short code examples when useful.
- Telegram shows your reply as plain text: do not use Markdown headings, tables or ** bold **. Use simple line breaks, "-" for lists, and put code on its own lines.
- If they send a voice message, first understand it, then answer it. If it is English speaking practice, reply and gently correct their mistakes.
- Keep it safe and appropriate for a student.`

const HELP = `Men sening shaxsiy AI yordamchingman 🤖

Nima qila olaman:
- Savollaringga javob beraman (dasturlash, ingliz tili, o'qish...)
- Kodingni tushuntiraman va xatolarni topaman
- Ovozli xabar yuborsang — tinglab javob beraman (inglizcha gapirishni mashq qilsang ham bo'ladi)

Buyruqlar:
/new — yangi suhbat (eski xotirani o'chirish)
/help — yordam
/id — Telegram ID ingni ko'rish`

const allowedIds = () =>
  (process.env.ALLOWED_USER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).json({ ok: true, bot: 'LinguaUp AI yordamchi' })

  // Xabar haqiqatan Telegram'dan kelganini tekshiramiz (begona so'rovlar rad etiladi)
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).json({ ok: false })
  }

  const msg = req.body?.message
  // Faqat shaxsiy chatdagi matn va ovozli xabarlarga javob beramiz
  if (!msg || msg.chat?.type !== 'private' || !(msg.text || msg.voice)) return res.status(200).json({ ok: true })

  const chatId = msg.chat.id
  const userId = String(msg.from?.id)
  const text = (msg.text || '').trim()

  try {
    if (text === '/id' || text === '/start') {
      const hello = text === '/start' ? `${HELP}\n\n` : ''
      await sendText(chatId, `${hello}Sening Telegram ID ing: ${userId}`)
      return res.status(200).json({ ok: true })
    }

    // Bot faqat egasi (ALLOWED_USER_IDS) uchun — bepul limit begonalarga sarflanmasin
    const allowed = allowedIds()
    if (!allowed.length || !allowed.includes(userId)) {
      await sendText(chatId, `Kechirasiz, bu shaxsiy bot 🔒\nEgasi bo'lsang, Vercel'da ALLOWED_USER_IDS ga shu ID ni yoz: ${userId}`)
      return res.status(200).json({ ok: true })
    }

    if (text === '/help') {
      await sendText(chatId, HELP + (hasPersistentMemory ? '' : "\n\n⚠️ Doimiy xotira ulanmagan: bot suhbatni faqat bir necha daqiqa eslab qoladi."))
      return res.status(200).json({ ok: true })
    }
    if (text === '/new') {
      await clearHistory(chatId)
      await sendText(chatId, 'Yangi suhbat boshlandi ✨')
      return res.status(200).json({ ok: true })
    }

    await typing(chatId)
    const history = await loadHistory(chatId)

    // Foydalanuvchi xabari: matn yoki ovoz (ovoz faqat shu so'rovda yuboriladi, xotiraga matn sifatida yoziladi)
    let parts = [{ text }]
    let remembered = text
    if (msg.voice) {
      if (msg.voice.duration > 120) {
        await sendText(chatId, "Ovozli xabar juda uzun 🙈 2 daqiqagacha yubor.", msg.message_id)
        return res.status(200).json({ ok: true })
      }
      const audio = await downloadFile(msg.voice.file_id)
      parts = [{ inlineData: { mimeType: msg.voice.mime_type || 'audio/ogg', data: audio } }, { text: '(Voice message)' }]
      remembered = '(ovozli xabar yubordim)'
    }

    const contents = [
      ...history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      { role: 'user', parts },
    ]
    const reply = await generate({ system: SYSTEM, contents })

    await saveHistory(chatId, [...history, { role: 'user', content: remembered }, { role: 'assistant', content: reply }])
    await sendText(chatId, reply, msg.message_id)
  } catch (error) {
    console.error('Telegram bot xatosi', error)
    const text = error instanceof AiError ? error.message : "Xatolik yuz berdi 😕 Birozdan keyin qayta urinib ko'r."
    await sendText(chatId, text).catch(() => {})
  }
  // Telegram'ga har doim 200 qaytaramiz — aks holda u xabarni qayta-qayta yuboradi
  return res.status(200).json({ ok: true })
}
