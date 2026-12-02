// ─────────────────────────────────────────────────────────────
// Telefon qo'ng'irog'i (ixtiyoriy) — Twilio orqali. Pullik xizmat!
// Telegram botlar o'zi qo'ng'iroq qila olmaydi, shuning uchun telefon
// operatori vazifasini Twilio bajaradi: raqamingizga qo'ng'iroq qilib,
// eslatmani ovoz chiqarib o'qiydi.
//
// Kerakli o'zgaruvchilar: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
// TWILIO_FROM_NUMBER (Twilio bergan raqam), MY_PHONE_NUMBER (+998...)
// ─────────────────────────────────────────────────────────────
const BASE = process.env.TWILIO_API_BASE || 'https://api.twilio.com' // test uchun almashtirsa bo'ladi

export const canCall = () =>
  ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER', 'MY_PHONE_NUMBER'].every((k) => process.env[k])

// XML uchun maxsus belgilarni xavfsiz holatga keltirish
const xml = (s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c])

export async function callMe(text) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const say = `Hello! This is your assistant. Reminder: ${xml(text.slice(0, 300))}`
  // TwiML — Twilio'ga qo'ng'iroqda nima qilishni aytuvchi kichik XML. Eslatma ikki marta o'qiladi.
  const twiml = `<Response><Say language="en-US">${say}</Say><Pause length="1"/><Say language="en-US">${say}</Say></Response>`
  const res = await fetch(`${BASE}/2010-04-01/Accounts/${sid}/Calls.json`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: process.env.MY_PHONE_NUMBER, From: process.env.TWILIO_FROM_NUMBER, Twiml: twiml }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(`Twilio ${res.status}: ${err.message || ''}`)
  }
}
