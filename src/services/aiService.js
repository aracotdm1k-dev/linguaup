import { tr } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// AI suhbat servisi: brauzer faqat o'zimizning /api/chat funksiyamizga
// murojaat qiladi. Claude API kaliti brauzerga hech qachon tushmaydi.
// ─────────────────────────────────────────────────────────────

async function post(body) {
  let res
  try {
    res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error(tr("Internet aloqasi yo'q yoki server javob bermadi."))
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || tr("Server xatosi ({status})", { status: res.status }))
  return data
}

// Keyingi javob + oxirgi gapdagi xato tuzatishi: { reply, correction }
export function sendChat({ scenario, level, messages }) {
  return post({ mode: 'chat', scenario, level, messages })
}

// Suhbat yakunidagi baho: { fluency, vocabulary, grammar, overall, strengths, improvements, ... }
export function getSpeakingReport({ scenario, level, messages }) {
  return post({ mode: 'report', scenario, level, messages })
}
