// ─────────────────────────────────────────────────────────────
// /api/telegram — shaxsiy AI yordamchi Telegram boti (webhook).
//
// Imkoniyatlar: savol-javob, ovozli xabarlar, eslatmalar ("ertaga 9 da
// eslat"), takrorlanuvchi eslatmalar, telefon qo'ng'irog'i (Twilio bilan),
// "eslab qol" ma'lumotlari.
//
// AI qanday qilib eslatma yaratadi? "Function calling": biz Gemini'ga
// add_reminder, save_note kabi funksiyalar ro'yxatini beramiz. Foydalanuvchi
// "eslat" desa, Gemini matn o'rniga "add_reminder(...)" chaqiruvini qaytaradi,
// biz uni bajaramiz va natijani foydalanuvchiga aytamiz.
//
// Muhit o'zgaruvchilari: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET,
// ALLOWED_USER_IDS, GEMINI_API_KEY, Redis (KV_REST_API_URL/TOKEN),
// ixtiyoriy Twilio (README'ga qarang).
// ─────────────────────────────────────────────────────────────
import { generate } from './_lib/gemini.js'
import { AiError } from './_lib/errors.js'
import { tg, sendText, typing, downloadFile } from './_lib/telegram.js'
import { loadHistory, saveHistory, clearHistory } from './_lib/memory.js'
import { hasRedis } from './_lib/redis.js'
import { canCall } from './_lib/phone.js'
import { nowForPrompt, parseLocal, formatLocal } from './_lib/time.js'
import * as R from './_lib/reminders.js'

// AI ga beriladigan funksiyalar ta'rifi (JSON Schema)
const TOOLS = [
  {
    name: 'add_reminder',
    description: 'Create a reminder that the bot will send to the user at a specific time. Use when the user asks to be reminded (eslat, eslatib qo\'y, remind me).',
    parametersJsonSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'What to remind about, short, in the user\'s language' },
        datetime: { type: 'string', description: 'When, in Tashkent local time, format YYYY-MM-DDTHH:MM' },
        repeat: { type: 'string', enum: ['none', 'daily', 'weekly'], description: 'Repeat schedule; "none" unless the user says every day / every week' },
        phone_call: { type: 'boolean', description: 'True only if the user asks to be called by phone (qo\'ng\'iroq qil, tel qil)' },
      },
      required: ['text', 'datetime', 'repeat', 'phone_call'],
    },
  },
  {
    name: 'save_note',
    description: 'Save a fact the user wants you to remember long-term (eslab qol, remember that ...).',
    parametersJsonSchema: {
      type: 'object',
      properties: { text: { type: 'string', description: 'The fact to remember, one sentence' } },
      required: ['text'],
    },
  },
  {
    name: 'list_reminders',
    description: 'Show the user their upcoming reminders.',
    parametersJsonSchema: { type: 'object', properties: {} },
  },
]

function systemPrompt(notes) {
  return `You are a personal AI assistant in Telegram for a teenage junior frontend developer from Uzbekistan who is learning React, JavaScript and English (preparing for IELTS).
Current date and time in Tashkent: ${nowForPrompt()}.

- Reply in the language the user writes in (usually Uzbek in Latin script; English if they write English).
- Be friendly, clear and concise. Explain programming like a patient mentor, with short code examples when useful.
- Telegram shows your reply as plain text: no Markdown headings, tables or ** bold **. Use line breaks and "-" for lists.
- When the user asks to be reminded of something, call add_reminder. Work out the exact Tashkent date and time from their words ("ertaga" = tomorrow, "indinga" = the day after tomorrow, "kechqurun" ~ 19:00, "ertalab" ~ 08:00, "tushlik" ~ 13:00, "1 soatdan keyin" = now + 1 hour). If the time is genuinely unclear, ask instead of guessing.
- When they ask you to remember a fact, call save_note. When they ask what reminders they have, call list_reminders.
- If they send a voice message, understand it and answer it. If it is English speaking practice, reply and gently correct their mistakes.
- Keep it safe and appropriate for a student.
${notes.length ? `\nThings the user asked you to remember:\n${notes.map((n) => `- ${n.text}`).join('\n')}` : ''}`
}

const HELP = `Men sening shaxsiy AI yordamchingman 🤖

Menga oddiy tilda yoz:
- "Ertaga soat 9 da matematika vazifasini eslat"
- "Har kuni 7:00 da turishimni eslat, qo'ng'iroq ham qil"
- "1 soatdan keyin suv ichishni eslat"
- "Eslab qol: Alining tug'ilgan kuni 15-mart"
- Har qanday savol: dasturlash, ingliz tili, o'qish...
- 🎤 Ovozli xabar ham yuborsang bo'ladi

Eslatma kelganda ✅ Bajardim ni bosmaguningcha har 5 daqiqada yana yozaman.

Buyruqlar:
/reminders — eslatmalarim
/notes — eslab qolganlarim
/new — yangi suhbat
/id — Telegram ID`

const allowedIds = () =>
  (process.env.ALLOWED_USER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
const isAllowed = (userId) => allowedIds().includes(String(userId))

const NEED_REDIS = "Eslatma va eslab qolish uchun ma'lumotlar bazasi kerak 🗄️\nVercel → Storage → Upstash (Redis) ni ulab, Redeploy qil (README'da yozilgan)."

// AI chaqirgan funksiyani bajarib, foydalanuvchiga ko'rsatiladigan matnni qaytaradi
async function runTool(chatId, call) {
  const args = call.args ?? {}
  if (!hasRedis()) return NEED_REDIS

  if (call.name === 'add_reminder') {
    const at = parseLocal(args.datetime)
    if (!at) return "Vaqtni tushunmadim 🤔 Masalan: \"ertaga soat 9:00 da\" deb yoz."
    if (at < Date.now() - 60_000) return `Bu vaqt (${formatLocal(at)}) o'tib ketgan 🙈 Boshqa vaqt ayt.`
    const wantsCall = Boolean(args.phone_call)
    const rem = await R.addReminder({ chatId, text: String(args.text || 'Eslatma').slice(0, 300), at, repeat: args.repeat, call: wantsCall })
    let msg = `✅ Eslatma qo'shildi:\n${R.describe(rem)}`
    if (wantsCall && !canCall()) msg += "\n\n📞 Qo'ng'iroq hali sozlanmagan (Twilio kerak) — hozircha Telegram'da eslataman."
    return msg
  }
  if (call.name === 'save_note') {
    await R.addNote(chatId, String(args.text || ''))
    return `🧠 Eslab qoldim: ${args.text}`
  }
  if (call.name === 'list_reminders') return remindersText(await R.listReminders(chatId))
  return null
}

const remindersText = (list) =>
  list.length ? `📋 Eslatmalaring:\n\n${list.map((r, i) => `${i + 1}. ${R.describe(r)}`).join('\n')}` : "Hozircha eslatma yo'q. Masalan: \"ertaga 9 da eslat\" deb yoz."

// Ro'yxat + har biriga 🗑 o'chirish tugmasi
async function sendReminderList(chatId) {
  const list = await R.listReminders(chatId)
  await tg('sendMessage', {
    chat_id: chatId,
    text: remindersText(list),
    ...(list.length && { reply_markup: { inline_keyboard: list.slice(0, 20).map((r, i) => [{ text: `🗑 ${i + 1}. ${r.text.slice(0, 30)}`, callback_data: `del:${r.id}` }]) } }),
  })
}

async function sendNotes(chatId) {
  const notes = await R.getNotes(chatId)
  await tg('sendMessage', {
    chat_id: chatId,
    text: notes.length ? `🧠 Eslab qolganlarim:\n\n${notes.map((n, i) => `${i + 1}. ${n.text}`).join('\n')}` : "Hozircha hech narsa eslab qolmaganman. \"Eslab qol: ...\" deb yoz.",
    ...(notes.length && { reply_markup: { inline_keyboard: notes.slice(-20).map((n) => [{ text: `🗑 ${n.text.slice(0, 35)}`, callback_data: `note:${n.id}` }]) } }),
  })
}

// Tugmalar bosilganda (✅, ⏰, 🗑)
async function handleCallback(cb) {
  const chatId = cb.message?.chat?.id
  const [action, id] = String(cb.data || '').split(':')
  let note = ''
  if (!isAllowed(cb.from?.id) || !chatId) note = '🔒'
  else if (action === 'ack') {
    const rem = await R.ackReminder(chatId, id)
    note = rem ? 'Barakalla! ✅' : 'Bu eslatma allaqachon yopilgan'
    if (rem) await tg('editMessageText', { chat_id: chatId, message_id: cb.message.message_id, text: `✅ Bajarildi: ${rem.text}` }).catch(() => {})
  } else if (action === 'snooze') {
    const rem = await R.snoozeReminder(chatId, id)
    note = rem ? '10 daqiqadan keyin yana eslataman ⏰' : 'Eslatma topilmadi'
    if (rem) await tg('editMessageText', { chat_id: chatId, message_id: cb.message.message_id, text: `⏰ 10 daqiqaga qoldirildi: ${rem.text}` }).catch(() => {})
  } else if (action === 'del') {
    note = (await R.deleteReminder(chatId, id)) ? "O'chirildi 🗑" : 'Topilmadi'
    await sendReminderList(chatId)
  } else if (action === 'note') {
    await R.deleteNote(chatId, id)
    note = "O'chirildi 🗑"
    await sendNotes(chatId)
  }
  await tg('answerCallbackQuery', { callback_query_id: cb.id, text: note }).catch(() => {})
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).json({ ok: true, bot: 'AI yordamchi' })

  // Xabar haqiqatan Telegram'dan kelganini tekshiramiz (begona so'rovlar rad etiladi)
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!secret || req.headers['x-telegram-bot-api-secret-token'] !== secret) return res.status(401).json({ ok: false })

  if (req.body?.callback_query) {
    await handleCallback(req.body.callback_query).catch((e) => console.error('Tugma xatosi', e))
    return res.status(200).json({ ok: true })
  }

  const msg = req.body?.message
  // Faqat shaxsiy chatdagi matn va ovozli xabarlarga javob beramiz
  if (!msg || msg.chat?.type !== 'private' || !(msg.text || msg.voice)) return res.status(200).json({ ok: true })

  const chatId = msg.chat.id
  const userId = String(msg.from?.id)
  const text = (msg.text || '').trim()

  try {
    if (text === '/id' || text === '/start') {
      await sendText(chatId, `${text === '/start' ? `${HELP}\n\n` : ''}Sening Telegram ID ing: ${userId}`)
      return res.status(200).json({ ok: true })
    }

    // Bot faqat egasi uchun — bepul limit begonalarga sarflanmasin
    if (!isAllowed(userId)) {
      await sendText(chatId, `Kechirasiz, bu shaxsiy bot 🔒\nEgasi bo'lsang, Vercel'da ALLOWED_USER_IDS ga shu ID ni yoz: ${userId}`)
      return res.status(200).json({ ok: true })
    }

    if (text === '/help') {
      await sendText(chatId, HELP + (hasRedis() ? '' : `\n\n⚠️ ${NEED_REDIS}`))
      return res.status(200).json({ ok: true })
    }
    if (text === '/new') {
      await clearHistory(chatId)
      await sendText(chatId, 'Yangi suhbat boshlandi ✨ (eslatmalar va eslab qolganlarim saqlanib qoldi)')
      return res.status(200).json({ ok: true })
    }
    if (text === '/reminders') {
      if (!hasRedis()) await sendText(chatId, NEED_REDIS)
      else await sendReminderList(chatId)
      return res.status(200).json({ ok: true })
    }
    if (text === '/notes') {
      if (!hasRedis()) await sendText(chatId, NEED_REDIS)
      else await sendNotes(chatId)
      return res.status(200).json({ ok: true })
    }

    await typing(chatId)
    const [history, notes] = await Promise.all([loadHistory(chatId), hasRedis() ? R.getNotes(chatId) : []])

    // Foydalanuvchi xabari: matn yoki ovoz (ovoz faqat shu so'rovda yuboriladi, xotiraga matn sifatida yoziladi)
    let parts = [{ text }]
    let remembered = text
    if (msg.voice) {
      if (msg.voice.duration > 120) {
        await sendText(chatId, 'Ovozli xabar juda uzun 🙈 2 daqiqagacha yubor.', msg.message_id)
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
    const { text: aiText, calls } = await generate({ system: systemPrompt(notes), contents, tools: TOOLS })

    // AI chaqirgan funksiyalarni bajaramiz va natijalarini javobga qo'shamiz
    const results = []
    for (const call of calls.slice(0, 5)) {
      const out = await runTool(chatId, call)
      if (out) results.push(out)
    }
    const reply = [aiText.trim(), ...results].filter(Boolean).join('\n\n') || 'Bajarildi ✅'

    await saveHistory(chatId, [...history, { role: 'user', content: remembered }, { role: 'assistant', content: reply }])
    await sendText(chatId, reply, msg.message_id)
  } catch (error) {
    console.error('Telegram bot xatosi', error)
    const errText = error instanceof AiError ? error.message : "Xatolik yuz berdi 😕 Birozdan keyin qayta urinib ko'r."
    await sendText(chatId, errText).catch(() => {})
  }
  // Telegram'ga har doim 200 qaytaramiz — aks holda u xabarni qayta-qayta yuboradi
  return res.status(200).json({ ok: true })
}
