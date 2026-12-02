// Claude (Anthropic) orqali javob olish — pullik, ANTHROPIC_API_KEY kerak
import Anthropic from '@anthropic-ai/sdk'
import { AiError } from './errors.js'

const MODEL = 'claude-opus-5-5'

export async function askClaude({ system, messages, schema, isReport }) {
  const client = new Anthropic()
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: isReport ? 4000 : 2000,
      // Javoblar qisqa — past effort tezroq va arzonroq, suhbat uchun yetarli
      output_config: { effort: isReport ? 'medium' : 'low', format: { type: 'json_schema', schema } },
      // Xavfsizlik filtri so'rovni rad etsa, server o'zi mos zaxira modelga o'tkazadi
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages,
    })
    if (response.stop_reason === 'refusal') throw new AiError(422, "AI bu xabarga javob bera olmadi. Boshqacha so'rab ko'ring.", 'REFUSED')
    const text = response.content.find((b) => b.type === 'text')?.text
    if (!text) throw new AiError(502, "AI bo'sh javob qaytardi. Qayta urinib ko'ring.", 'EMPTY')
    return text
  } catch (error) {
    if (error instanceof AiError) throw error
    if (error instanceof Anthropic.RateLimitError) throw new AiError(429, "Juda ko'p so'rov yuborildi. Bir daqiqadan keyin urinib ko'ring.", 'RATE_LIMITED')
    if (error instanceof Anthropic.AuthenticationError) throw new AiError(500, "Serverdagi Claude API kaliti noto'g'ri.", 'KEY_INVALID')
    if (error instanceof Anthropic.APIError) {
      console.error('Claude API error', error.status, error.message)
      throw new AiError(502, "AI xizmatida xatolik. Birozdan keyin qayta urinib ko'ring.", 'UPSTREAM', error.status)
    }
    throw error
  }
}
