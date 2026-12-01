// ─────────────────────────────────────────────────────────────
// /api/chat — AI suhbatdosh uchun server funksiyasi (Vercel Function).
//
// Nega server kerak? Claude API kaliti maxfiy. Agar u brauzer kodida
// bo'lsa, har kim uni ko'rib olishi mumkin. Shuning uchun brauzer bu
// funksiyaga murojaat qiladi, funksiya esa Claude API'ga kalit bilan boradi.
// Kalit Vercel'dagi ANTHROPIC_API_KEY muhit o'zgaruvchisida saqlanadi.
// ─────────────────────────────────────────────────────────────
import Anthropic from '@anthropic-ai/sdk'

const MODEL = 'claude-opus-5-5'
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
const MAX_TURNS = 40 // tarixdagi xabarlar chegarasi (xarajatni cheklash uchun)
const MAX_CHARS = 1200 // bitta xabar uzunligi chegarasi

// Suhbat stsenariylari — model qanday rol o'ynashini belgilaydi
const SCENARIOS = {
  free: 'You are a friendly English conversation partner. Chat naturally about everyday topics the learner brings up, and keep the conversation going.',
  ielts:
    'You are an IELTS Speaking examiner running a short mock test. Go through Part 1 (3-4 short personal questions on one topic), then Part 2 (give one cue card and ask the learner to talk for 1-2 minutes), then Part 3 (2-3 deeper discussion questions related to Part 2). Ask one question at a time, like a real examiner, and keep your own turns short.',
  interview:
    'You are a recruiter interviewing the learner for a junior job they are interested in (ask which job first). Ask typical interview questions one at a time and react naturally to the answers.',
  cafe: 'You are a waiter in a busy cafe in London. The learner is a customer. Take their order, answer questions about the menu, and handle small problems realistically.',
  travel:
    'You are an airport check-in agent and later a hotel receptionist. Help the learner check in, deal with baggage and seat questions, then book a room. Keep it realistic.',
}

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: "Your next conversational turn, in English." },
    correction: {
      type: 'object',
      properties: {
        has_error: { type: 'boolean' },
        corrected: { type: 'string', description: "The learner's last message rewritten in correct, natural English. Empty if there was no error." },
        tip_uz: { type: 'string', description: 'One short explanation of the main mistake, in Uzbek (Latin script). Empty if there was no error.' },
      },
      required: ['has_error', 'corrected', 'tip_uz'],
      additionalProperties: false,
    },
  },
  required: ['reply', 'correction'],
  additionalProperties: false,
}

const REPORT_SCHEMA = {
  type: 'object',
  properties: {
    fluency: { type: 'string', description: 'Estimated IELTS band for Fluency and Coherence, e.g. "6.0"' },
    vocabulary: { type: 'string', description: 'Estimated band for Lexical Resource' },
    grammar: { type: 'string', description: 'Estimated band for Grammatical Range and Accuracy' },
    overall: { type: 'string', description: 'Estimated overall band (pronunciation not assessed)' },
    strengths: { type: 'array', items: { type: 'string' }, description: '2-3 strengths, in Uzbek' },
    improvements: { type: 'array', items: { type: 'string' }, description: '2-4 concrete things to improve with an English example each, in Uzbek' },
    useful_phrases: { type: 'array', items: { type: 'string' }, description: '3 English phrases the learner could have used' },
    summary_uz: { type: 'string', description: 'Two or three encouraging sentences in Uzbek' },
  },
  required: ['fluency', 'vocabulary', 'grammar', 'overall', 'strengths', 'improvements', 'useful_phrases', 'summary_uz'],
  additionalProperties: false,
}

function chatSystem(scenario, level) {
  return `${SCENARIOS[scenario]}

The learner is a young person from Uzbekistan practising spoken English. Their level is about CEFR ${level}.
- Write your reply in English at a level they can follow (simpler words for A1-A2, richer language for B2-C1).
- Keep replies short: one to three sentences, usually ending with a question so they keep speaking. Their messages come from speech recognition, so ignore missing punctuation and capital letters.
- In "correction", look only at the learner's latest message. Report real grammar or word-choice errors that a teacher would point out; do not flag punctuation, capitalisation or speech-recognition artefacts. Write tip_uz in Uzbek (Latin script), one sentence.
- Stay in your role and keep the conversation appropriate for students. If the learner writes in Uzbek or Russian, answer in simple English and encourage them to try in English.`
}

const REPORT_SYSTEM = `You are an experienced IELTS Speaking examiner. Read the practice conversation and estimate the learner's speaking level from their messages only (labelled "user"). Pronunciation cannot be judged from text, so leave it out and estimate the overall band from the other three criteria. Be honest but encouraging: the learner is a teenager from Uzbekistan. Write feedback in Uzbek (Latin script) and keep English examples in English.`

// Kiruvchi ma'lumotni tekshirish — brauzerdan kelgan hech narsaga ko'r-ko'rona ishonmaymiz
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null
  const list = raw
    .slice(-MAX_TURNS)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
  // API birinchi xabar "user" bo'lishini talab qiladi; suhbatni AI boshlagan bo'lsa, qo'shimcha qilamiz
  if (list[0]?.role === 'assistant') list.unshift({ role: 'user', content: '(The learner opened the practice session.)' })
  return list
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Faqat POST so\'rov qabul qilinadi.' })
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "AI hali sozlanmagan: serverda ANTHROPIC_API_KEY yo'q. README'dagi yo'riqnomani ko'ring." })
  }

  const { mode = 'chat', scenario = 'free', level = 'B1', messages } = req.body ?? {}
  const isReport = mode === 'report'
  const history = cleanMessages(messages)
  // Suhbatda oxirgi xabar foydalanuvchiniki bo'lishi kerak; baho uchun esa suhbat AI javobi bilan tugashi mumkin
  if (!history?.length || (!isReport && history.at(-1).role !== 'user')) {
    return res.status(400).json({ error: "Xabarlar noto'g'ri formatda." })
  }
  if (!history.some((m) => m.role === 'user')) return res.status(400).json({ error: "Xabarlar noto'g'ri formatda." })
  if (!SCENARIOS[scenario] || !LEVELS.includes(level)) return res.status(400).json({ error: "Noma'lum stsenariy yoki daraja." })

  const client = new Anthropic()

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: isReport ? 4000 : 2000,
      // Javoblar qisqa — past effort tezroq va arzonroq, suhbat uchun yetarli
      output_config: {
        effort: isReport ? 'medium' : 'low',
        format: { type: 'json_schema', schema: isReport ? REPORT_SCHEMA : CHAT_SCHEMA },
      },
      // Xavfsizlik filtri so'rovni rad etsa, server o'zi mos zaxira modelga o'tkazadi
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: isReport ? REPORT_SYSTEM : chatSystem(scenario, level),
      messages: isReport
        ? [{ role: 'user', content: `Conversation (scenario: ${scenario}, level ~${level}):\n\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}` }]
        : history,
    })

    if (response.stop_reason === 'refusal') {
      return res.status(422).json({ error: "AI bu xabarga javob bera olmadi. Boshqacha so'rab ko'ring." })
    }
    const text = response.content.find((b) => b.type === 'text')?.text
    if (!text) return res.status(502).json({ error: "AI bo'sh javob qaytardi. Qayta urinib ko'ring." })
    return res.status(200).json(JSON.parse(text))
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Juda ko'p so'rov yuborildi. Bir daqiqadan keyin urinib ko'ring." })
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return res.status(500).json({ error: "Serverdagi API kalit noto'g'ri." })
    }
    if (error instanceof Anthropic.APIError) {
      console.error('Claude API error', error.status, error.message)
      return res.status(502).json({ error: 'AI xizmatida xatolik. Birozdan keyin qayta urinib ko\'ring.' })
    }
    if (error instanceof SyntaxError) {
      return res.status(502).json({ error: "AI javobini o'qib bo'lmadi. Qayta urinib ko'ring." })
    }
    console.error(error)
    return res.status(500).json({ error: 'Kutilmagan xatolik.' })
  }
}
