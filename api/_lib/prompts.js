// ─────────────────────────────────────────────────────────────
// AI suhbat uchun umumiy sozlamalar: stsenariylar, ko'rsatmalar (prompt)
// va javob sxemalari. Claude ham, Gemini ham shu fayldan foydalanadi.
// (_lib papkasidagi fayllar Vercel'da alohida funksiya bo'lib qolmaydi.)
// ─────────────────────────────────────────────────────────────
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
export const MAX_TURNS = 40 // tarixdagi xabarlar chegarasi (xarajatni cheklash uchun)
export const MAX_CHARS = 1200 // bitta xabar uzunligi chegarasi

// Suhbat stsenariylari — model qanday rol o'ynashini belgilaydi
export const SCENARIOS = {
  free: 'You are a friendly English conversation partner. Chat naturally about everyday topics the learner brings up, and keep the conversation going.',
  ielts:
    'You are an IELTS Speaking examiner running a short mock test. Go through Part 1 (3-4 short personal questions on one topic), then Part 2 (give one cue card and ask the learner to talk for 1-2 minutes), then Part 3 (2-3 deeper discussion questions related to Part 2). Ask one question at a time, like a real examiner, and keep your own turns short.',
  interview:
    'You are a recruiter interviewing the learner for a junior job they are interested in (ask which job first). Ask typical interview questions one at a time and react naturally to the answers.',
  cafe: 'You are a waiter in a busy cafe in London. The learner is a customer. Take their order, answer questions about the menu, and handle small problems realistically.',
  travel:
    'You are an airport check-in agent and later a hotel receptionist. Help the learner check in, deal with baggage and seat questions, then book a room. Keep it realistic.',
}

export const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: "Your next conversational turn, in English." },
    correction: {
      type: 'object',
      properties: {
        has_error: { type: 'boolean' },
        corrected: { type: 'string', description: "The learner's last message rewritten in correct, natural English. Empty if there was no error." },
        tip: { type: 'string', description: "One short explanation of the main mistake, in the learner's interface language. Empty if there was no error." },
      },
      required: ['has_error', 'corrected', 'tip'],
      additionalProperties: false,
    },
  },
  required: ['reply', 'correction'],
  additionalProperties: false,
}

export const REPORT_SCHEMA = {
  type: 'object',
  properties: {
    fluency: { type: 'string', description: 'Estimated IELTS band for Fluency and Coherence, e.g. "6.0"' },
    vocabulary: { type: 'string', description: 'Estimated band for Lexical Resource' },
    grammar: { type: 'string', description: 'Estimated band for Grammatical Range and Accuracy' },
    overall: { type: 'string', description: 'Estimated overall band (pronunciation not assessed)' },
    strengths: { type: 'array', items: { type: 'string' }, description: "2-3 strengths, in the learner's interface language" },
    improvements: { type: 'array', items: { type: 'string' }, description: "2-4 concrete things to improve with an English example each, in the learner's interface language" },
    useful_phrases: { type: 'array', items: { type: 'string' }, description: '3 English phrases the learner could have used' },
    summary: { type: 'string', description: "Two or three encouraging sentences in the learner's interface language" },
  },
  required: ['fluency', 'vocabulary', 'grammar', 'overall', 'strengths', 'improvements', 'useful_phrases', 'summary'],
  additionalProperties: false,
}

export const UI_LANGS = { uz: 'Uzbek (Latin script)', ru: 'Russian', en: 'English' }

export function chatSystem(scenario, level, lang = 'uz') {
  return `${SCENARIOS[scenario]}

The learner is a young person from Uzbekistan practising spoken English. Their level is about CEFR ${level}.
- Write your reply in English at a level they can follow (simpler words for A1-A2, richer language for B2-C1).
- Keep replies short: one to three sentences, usually ending with a question so they keep speaking. Their messages come from speech recognition, so ignore missing punctuation and capital letters.
- In "correction", look only at the learner's latest message. Report real grammar or word-choice errors that a teacher would point out; do not flag punctuation, capitalisation or speech-recognition artefacts. Write the tip in ${UI_LANGS[lang]}, one sentence.
- Stay in your role and keep the conversation appropriate for students. If the learner writes in Uzbek or Russian, answer in simple English and encourage them to try in English.`
}

export const reportSystem = (lang = 'uz') => `You are an experienced IELTS Speaking examiner. Read the practice conversation and estimate the learner's speaking level from their messages only (labelled "user"). Pronunciation cannot be judged from text, so leave it out and estimate the overall band from the other three criteria. Be honest but encouraging: the learner is a teenager from Uzbekistan. Write the feedback in ${UI_LANGS[lang]} and keep English examples in English.`

// Baho uchun butun suhbat bitta matnga aylantiriladi
export function reportPrompt(scenario, level, history) {
  return `Conversation (scenario: ${scenario}, level ~${level}):\n\n${history.map((m) => `${m.role}: ${m.content}`).join('\n')}`
}
