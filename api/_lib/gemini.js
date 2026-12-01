// Google Gemini orqali javob olish — bepul tarifi bor, GEMINI_API_KEY kerak.
// Kalit: https://aistudio.google.com/apikey
import { GoogleGenAI, ApiError } from '@google/genai'
import { AiError } from './errors.js'

// Model nomini Vercel'da GEMINI_MODEL bilan almashtirish mumkin
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash'

export async function askGemini({ system, messages, schema }) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      // Gemini'da rollar "user" va "model" deb ataladi
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      config: {
        systemInstruction: system,
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
      },
    })
    const text = response.text
    if (!text) throw new AiError(502, "AI javob bermadi (filtr yoki bo'sh javob). Boshqacha so'rab ko'ring.")
    return text
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof ApiError) {
      console.error('Gemini API error', error.status, error.message)
      if (error.status === 429) throw new AiError(429, "Bepul limit tugadi yoki juda tez so'rov yuborildi. Birozdan keyin urinib ko'ring.")
      if (error.status === 400 || error.status === 401 || error.status === 403) {
        throw new AiError(500, "Serverdagi Gemini kaliti yoki model nomi noto'g'ri.")
      }
      throw new AiError(502, "AI xizmatida xatolik. Birozdan keyin qayta urinib ko'ring.")
    }
    throw error
  }
}
