// ─────────────────────────────────────────────────────────────
// /api/chat — AI suhbatdosh uchun server funksiyasi (Vercel Function).
//
// Nega server kerak? AI kaliti maxfiy. Agar u brauzer kodida bo'lsa,
// har kim uni ko'rib olishi mumkin. Shuning uchun brauzer bu funksiyaga
// murojaat qiladi, funksiya esa AI xizmatiga kalit bilan boradi.
//
// Qaysi AI ishlaydi? Vercel'dagi muhit o'zgaruvchilariga qarab:
//   GEMINI_API_KEY    → Google Gemini (bepul tarifi bor)
//   ANTHROPIC_API_KEY → Claude (pullik)
// Ikkalasi ham bo'lsa — Gemini. AI_PROVIDER=claude bilan Claude'ni tanlash mumkin.
// ─────────────────────────────────────────────────────────────
import { LEVELS, MAX_TURNS, MAX_CHARS, SCENARIOS, CHAT_SCHEMA, REPORT_SCHEMA, chatSystem, reportSystem, reportPrompt, UI_LANGS } from './_lib/prompts.js'
import { AiError } from './_lib/errors.js'
import { askGemini } from './_lib/gemini.js'
import { askClaude } from './_lib/claude.js'

function pickProvider() {
  const forced = process.env.AI_PROVIDER
  if (forced === 'claude' && process.env.ANTHROPIC_API_KEY) return askClaude
  if (forced === 'gemini' && process.env.GEMINI_API_KEY) return askGemini
  if (process.env.GEMINI_API_KEY) return askGemini
  if (process.env.ANTHROPIC_API_KEY) return askClaude
  return null
}

// Kiruvchi ma'lumotni tekshirish — brauzerdan kelgan hech narsaga ko'r-ko'rona ishonmaymiz
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null
  const list = raw
    .slice(-MAX_TURNS)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
  // Suhbat birinchi xabari "user" bo'lishi kerak; suhbatni AI boshlagan bo'lsa, qo'shimcha qilamiz
  if (list[0]?.role === 'assistant') list.unshift({ role: 'user', content: '(The learner opened the practice session.)' })
  return list
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: "Faqat POST so'rov qabul qilinadi.", code: 'BAD_REQUEST' })

  const ask = pickProvider()
  if (!ask) {
    return res.status(503).json({ error: "AI hali sozlanmagan: serverda GEMINI_API_KEY yoki ANTHROPIC_API_KEY yo'q. README'dagi yo'riqnomani ko'ring.", code: 'NOT_CONFIGURED' })
  }

  const { mode = 'chat', scenario = 'free', level = 'B1', lang = 'uz', messages } = req.body ?? {}
  const isReport = mode === 'report'
  const history = cleanMessages(messages)
  // Suhbatda oxirgi xabar foydalanuvchiniki bo'lishi kerak; baho uchun esa suhbat AI javobi bilan tugashi mumkin
  if (!history?.length || !history.some((m) => m.role === 'user') || (!isReport && history.at(-1).role !== 'user')) {
    return res.status(400).json({ error: "Xabarlar noto'g'ri formatda.", code: 'BAD_REQUEST' })
  }
  if (!SCENARIOS[scenario] || !LEVELS.includes(level) || !UI_LANGS[lang]) return res.status(400).json({ error: "Noma'lum stsenariy, daraja yoki til.", code: 'BAD_REQUEST' })

  try {
    const text = await ask({
      isReport,
      system: isReport ? reportSystem(lang) : chatSystem(scenario, level, lang),
      messages: isReport ? [{ role: 'user', content: reportPrompt(scenario, level, history) }] : history,
      schema: isReport ? REPORT_SCHEMA : CHAT_SCHEMA,
    })
    return res.status(200).json(JSON.parse(text))
  } catch (error) {
    if (error instanceof AiError) return res.status(error.status).json({ error: error.message, code: error.code, detail: error.detail })
    if (error instanceof SyntaxError) return res.status(502).json({ error: "AI javobini o'qib bo'lmadi. Qayta urinib ko'ring.", code: 'BAD_REPLY' })
    console.error(error)
    return res.status(500).json({ error: 'Kutilmagan xatolik.', code: 'UNEXPECTED' })
  }
}
