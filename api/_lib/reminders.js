// ─────────────────────────────────────────────────────────────
// Eslatmalar va eslab qolingan ma'lumotlar (Redis'da saqlanadi).
//
// Tuzilma:
//   rem:<id>          — eslatma (JSON)
//   rem:due           — sorted set: qiymat = eslatma id, ball = qachon chalinishi (ms)
//   rem:chat:<chatId> — shu chatdagi eslatmalar id lari
//   notes:<chatId>    — "eslab qol" deyilgan ma'lumotlar ro'yxati
//
// "Budilnik" rejimi: eslatma chalinganda ✅ bosilmaguncha har 5 daqiqada
// qayta yuboriladi (ko'pi bilan 3 marta).
// ─────────────────────────────────────────────────────────────
import { redis, getJSON, setJSON } from './redis.js'
import { tg } from './telegram.js'
import { canCall, callMe } from './phone.js'
import { formatLocal } from './time.js'

const NAG_MINUTES = 5
const NAG_TIMES = 3
const DAY = 86_400_000
const REPEAT_STEP = { daily: DAY, weekly: 7 * DAY }
const REPEAT_LABEL = { daily: 'har kuni', weekly: 'har hafta' }

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export async function addReminder({ chatId, text, at, repeat = 'none', call = false }) {
  const rem = { id: newId(), chatId, text, at, repeat: REPEAT_STEP[repeat] ? repeat : 'none', call: Boolean(call), status: 'scheduled', nagLeft: 0 }
  await setJSON(`rem:${rem.id}`, rem)
  await redis('ZADD', 'rem:due', at, rem.id)
  await redis('SADD', `rem:chat:${chatId}`, rem.id)
  return rem
}

export async function listReminders(chatId) {
  const ids = (await redis('SMEMBERS', `rem:chat:${chatId}`)) ?? []
  const list = (await Promise.all(ids.map((id) => getJSON(`rem:${id}`)))).filter(Boolean)
  return list.sort((a, b) => a.at - b.at)
}

export async function deleteReminder(chatId, id) {
  const rem = await getJSON(`rem:${id}`)
  if (!rem || String(rem.chatId) !== String(chatId)) return false // faqat o'z eslatmasini o'chira oladi
  await redis('DEL', `rem:${id}`)
  await redis('ZREM', 'rem:due', id)
  await redis('SREM', `rem:chat:${chatId}`, id)
  return true
}

export const describe = (r) =>
  `${formatLocal(r.at)}${r.repeat !== 'none' ? ` (${REPEAT_LABEL[r.repeat]})` : ''}${r.call ? ' 📞' : ''} — ${r.text}`

// Eslatma yakunlandi: takrorlanuvchi bo'lsa keyingi vaqtga o'tkaziladi, bo'lmasa o'chiriladi
async function finish(rem, now = Date.now()) {
  const step = REPEAT_STEP[rem.repeat]
  if (!step) return deleteReminder(rem.chatId, rem.id)
  let next = rem.at
  while (next <= now) next += step
  const updated = { ...rem, at: next, status: 'scheduled', nagLeft: 0 }
  await setJSON(`rem:${rem.id}`, updated)
  await redis('ZADD', 'rem:due', next, rem.id)
}

// ✅ Bajardim
export async function ackReminder(chatId, id) {
  const rem = await getJSON(`rem:${id}`)
  if (!rem || String(rem.chatId) !== String(chatId)) return null
  await redis('ZREM', 'rem:due', id)
  await finish(rem)
  return rem
}

// ⏰ 10 daqiqadan keyin
export async function snoozeReminder(chatId, id, minutes = 10) {
  const rem = await getJSON(`rem:${id}`)
  if (!rem || String(rem.chatId) !== String(chatId)) return null
  const at = Date.now() + minutes * 60_000
  await setJSON(`rem:${id}`, { ...rem, status: 'snoozed', nagLeft: 0, snoozeUntil: at })
  await redis('ZADD', 'rem:due', at, id)
  return rem
}

const buttons = (id) => ({
  inline_keyboard: [
    [
      { text: '✅ Bajardim', callback_data: `ack:${id}` },
      { text: '⏰ 10 daqiqa keyin', callback_data: `snooze:${id}` },
    ],
  ],
})

// Har daqiqada chaqiriladi: vaqti kelgan eslatmalarni yuboradi
export async function processDue(now = Date.now()) {
  const ids = (await redis('ZRANGEBYSCORE', 'rem:due', '-inf', now, 'LIMIT', 0, 50)) ?? []
  let sent = 0
  for (const id of ids) {
    // ZREM 1 qaytarsa — bu eslatmani biz "oldik" (ikki marta yuborilmasligi uchun)
    if (Number(await redis('ZREM', 'rem:due', id)) !== 1) continue
    const rem = await getJSON(`rem:${id}`)
    if (!rem) continue
    try {
      const firstRing = rem.status !== 'firing'
      const nagLeft = firstRing ? NAG_TIMES : rem.nagLeft - 1
      const title = firstRing ? '🔔 Eslatma!' : nagLeft === 0 ? '🔔 Oxirgi marta eslataman!' : '🔔 Yana eslataman — hali bajarmadingmi?'
      await tg('sendMessage', { chat_id: rem.chatId, text: `${title}\n\n${rem.text}`, reply_markup: buttons(id) })
      sent++

      if (firstRing && rem.call && canCall()) {
        await callMe(rem.text).catch((e) => tg('sendMessage', { chat_id: rem.chatId, text: `📞 Qo'ng'iroq qilib bo'lmadi: ${e.message}` }))
      }

      if (nagLeft > 0) {
        // ✅ bosilmaguncha 5 daqiqadan keyin yana eslatamiz
        await setJSON(`rem:${id}`, { ...rem, status: 'firing', nagLeft })
        await redis('ZADD', 'rem:due', now + NAG_MINUTES * 60_000, id)
      } else {
        await finish({ ...rem, status: 'firing' }, now)
      }
    } catch (e) {
      console.error('Eslatmani yuborib bo\'lmadi', id, e.message)
      await redis('ZADD', 'rem:due', now + 60_000, id) // keyingi daqiqada qayta urinamiz
    }
  }
  return sent
}

// ── "Eslab qol" ma'lumotlari ──────────────────────────────────
export const getNotes = async (chatId) => (await getJSON(`notes:${chatId}`)) ?? []

export async function addNote(chatId, text) {
  const notes = await getNotes(chatId)
  notes.push({ id: newId(), text: text.slice(0, 500), at: Date.now() })
  await setJSON(`notes:${chatId}`, notes.slice(-100))
}

export async function deleteNote(chatId, id) {
  const notes = await getNotes(chatId)
  await setJSON(`notes:${chatId}`, notes.filter((n) => n.id !== id))
}
