// Google Gemini orqali javob olish — bepul tarifi bor, GEMINI_API_KEY kerak.
// Kalit: https://aistudio.google.com/apikey
import { GoogleGenAI, ApiError } from '@google/genai'
import { AiError } from './errors.js'

// Model nomini Vercel'da GEMINI_MODEL bilan almashtirish mumkin
const PREFERRED_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash'

// Sozlangan model topilmasa, kalitda mavjud mos model avtomatik tanlanadi
// va keyingi so'rovlar uchun eslab qolinadi (funksiya "issiq" turgan vaqtda)
let discoveredModel = null

// Matnli suhbat uchun mos "flash" modelni ro'yxatdan topish
async function discoverModel(ai) {
  const candidates = []
  const pager = await ai.models.list({ config: { pageSize: 100 } })
  for await (const m of pager) {
    const name = (m.name || '').replace(/^models\//, '')
    const canChat = (m.supportedActions || []).includes('generateContent')
    const special = /image|tts|audio|live|embed|vision|thinking-exp|robotics|computer/i.test(name)
    if (canChat && /flash/i.test(name) && !special) candidates.push(name)
  }
  if (!candidates.length) return null
  // Barqaror (preview/exp bo'lmagan) va yangiroq versiyalar birinchi
  const score = (n) => (/preview|exp/i.test(n) ? 0 : 1000) + (parseFloat(n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1]) || 0) * 10 - (/lite/i.test(n) ? 1 : 0)
  candidates.sort((a, b) => score(b) - score(a))
  return candidates[0]
}

// Bitta so'rov. schema berilsa — javob JSON formatida; tools berilsa — AI funksiya chaqirishi mumkin
function request(ai, model, { system, contents, schema, tools }) {
  return ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: system,
      ...(schema && { responseMimeType: 'application/json', responseJsonSchema: schema }),
      ...(tools && { tools: [{ functionDeclarations: tools }] }),
    },
  })
}

// Oddiy xabarlar ro'yxatini Gemini formatiga o'tkazish ("assistant" → "model")
export const toContents = (messages) =>
  messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: m.parts ?? [{ text: m.content }] }))

const isModelMissing = (e) => e instanceof ApiError && (e.status === 404 || (e.status === 400 && /model|not found|not supported/i.test(e.message)))

// LinguaUp AI suhbat uchun: JSON javob qaytaradi
export function askGemini({ system, messages, schema }) {
  return generate({ system, contents: toContents(messages), schema })
}

// Umumiy funksiya (Telegram bot ham ishlatadi): matn yoki JSON qaytaradi
export async function generate(params) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  let model = discoveredModel || PREFERRED_MODEL
  try {
    let response
    try {
      response = await request(ai, model, params)
    } catch (e) {
      if (!isModelMissing(e)) throw e
      // Model topilmadi — mavjud modellar ichidan mosini tanlab, bir marta qayta urinamiz
      console.warn(`Gemini model "${model}" topilmadi, boshqasini qidiryapman...`)
      const found = await discoverModel(ai)
      if (!found || found === model) throw e
      discoveredModel = model = found
      console.warn(`Gemini model tanlandi: ${model}`)
      response = await request(ai, model, params)
    }
    const text = response.text
    // tools bilan: matn va funksiya chaqiruvlari birga qaytariladi
    if (params.tools) {
      const calls = response.functionCalls ?? []
      if (!text && !calls.length) throw new AiError(502, "AI javob bermadi. Boshqacha so'rab ko'ring.", 'EMPTY')
      return { text: text ?? '', calls }
    }
    if (!text) throw new AiError(502, "AI javob bermadi (filtr yoki bo'sh javob). Boshqacha so'rab ko'ring.", 'EMPTY')
    return text
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof ApiError) {
      console.error('Gemini API error', model, error.status, error.message)
      const code = ` (kod ${error.status})`
      if (error.status === 429) throw new AiError(429, "Bepul limit tugadi yoki juda tez so'rov yuborildi. Birozdan keyin urinib ko'ring." + code, 'RATE_LIMITED', error.status)
      if (error.status === 401 || error.status === 403) throw new AiError(500, "Serverdagi Gemini kaliti noto'g'ri yoki ruxsat yo'q." + code, 'KEY_INVALID', error.status)
      if (isModelMissing(error)) throw new AiError(500, `Gemini modeli topilmadi: ${model}. Vercel'da GEMINI_MODEL ni tekshiring.` + code, 'MODEL_MISSING', error.status)
      if (error.status === 503) throw new AiError(503, "AI hozir band. Bir ozdan keyin qayta urinib ko'ring." + code, 'BUSY', error.status)
      throw new AiError(502, "AI xizmatida xatolik. Birozdan keyin qayta urinib ko'ring." + code, 'UPSTREAM', error.status)
    }
    throw error
  }
}
