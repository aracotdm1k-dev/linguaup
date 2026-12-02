// ─────────────────────────────────────────────────────────────
// AI suhbat servisi: brauzer faqat o'zimizning /api/chat funksiyamizga
// murojaat qiladi. AI kaliti brauzerga hech qachon tushmaydi.
// Xatolar kod bilan keladi (err.code) — utils/aiErrors.js ularni tilga o'giradi.
// ─────────────────────────────────────────────────────────────
import { tr } from '../i18n/core'

async function post(body) {
  let res
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw Object.assign(new Error(tr("Internet aloqasi yo'q yoki server javob bermadi.")), { code: 'NETWORK' })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(data.error || tr('Server xatosi ({status})', { status: res.status })), { code: data.code, detail: data.detail })
  }
  return data
}

// Keyingi javob + oxirgi gapdagi xato tuzatishi: { reply, correction }
// lang — foydalanuvchi interfeys tili: izohlar shu tilda yoziladi
export function sendChat({ scenario, level, lang, messages }) {
  return post({ mode: 'chat', scenario, level, lang, messages })
}

// Suhbat yakunidagi baho: { fluency, vocabulary, grammar, overall, strengths, improvements, ... }
export function getSpeakingReport({ scenario, level, lang, messages }) {
  return post({ mode: 'report', scenario, level, lang, messages })
}
