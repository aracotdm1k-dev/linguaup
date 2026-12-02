// ─────────────────────────────────────────────────────────────
// Telegram Bot API bilan ishlash uchun kichik yordamchilar.
// Hujjat: https://core.telegram.org/bots/api
// ─────────────────────────────────────────────────────────────
const BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org' // test uchun almashtirsa bo'ladi
const TOKEN = () => process.env.TELEGRAM_BOT_TOKEN

export async function tg(method, payload) {
  const res = await fetch(`${BASE}/bot${TOKEN()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description || res.status}`)
  return data.result
}

// Telegram bitta xabarda 4096 belgigacha qabul qiladi — uzun javobni bo'lib yuboramiz
export async function sendText(chatId, text, replyTo) {
  const LIMIT = 4000
  const chunks = []
  let rest = text.trim() || '…'
  while (rest.length > LIMIT) {
    const cut = rest.lastIndexOf('\n', LIMIT) > LIMIT / 2 ? rest.lastIndexOf('\n', LIMIT) : LIMIT
    chunks.push(rest.slice(0, cut))
    rest = rest.slice(cut).trimStart()
  }
  chunks.push(rest)
  for (const [i, chunk] of chunks.entries()) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: chunk,
      ...(i === 0 && replyTo && { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } }),
    })
  }
}

// "yozmoqda..." belgisi
export const typing = (chatId) => tg('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {})

// Ovozli xabar faylini yuklab olib, base64 ko'rinishida qaytaradi
export async function downloadFile(fileId) {
  const file = await tg('getFile', { file_id: fileId })
  const res = await fetch(`${BASE}/file/bot${TOKEN()}/${file.file_path}`)
  if (!res.ok) throw new Error(`Faylni yuklab bo'lmadi: ${res.status}`)
  return Buffer.from(await res.arrayBuffer()).toString('base64')
}
