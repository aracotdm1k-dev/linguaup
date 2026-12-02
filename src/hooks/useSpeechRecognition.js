import { useEffect, useRef, useState } from 'react'
import { tr } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Nutqni matnga aylantirish (Web Speech API — SpeechRecognition).
// Chrome, Edge va Safari'da ishlaydi; Firefox'da yo'q — u yerda yozib yuboriladi.
// onFinal(text) — gapirib bo'lingandan keyin yakuniy matn bilan chaqiriladi.
// ─────────────────────────────────────────────────────────────
export function useSpeechRecognition({ lang = 'en-US', onFinal } = {}) {
  const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('') // gapirayotganda chiqib turadigan matn
  const [error, setError] = useState(null)
  const recRef = useRef(null)
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  const start = () => {
    if (!Recognition || listening) return
    setError(null)
    const rec = new Recognition()
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = false // bir gap aytilgach o'zi to'xtaydi
    let finalText = ''
    rec.onresult = (e) => {
      let text = ''
      for (const r of e.results) {
        if (r.isFinal) finalText = r[0].transcript
        else text += r[0].transcript
      }
      setInterim(finalText || text)
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') setError(tr("Mikrofonga ruxsat berilmadi."))
      else if (e.error === 'no-speech') setError(tr("Ovoz eshitilmadi. Qayta urinib ko'ring."))
      else if (e.error !== 'aborted') setError(tr("Nutqni tanib bo'lmadi."))
    }
    rec.onend = () => {
      setListening(false)
      setInterim('')
      if (finalText.trim()) onFinalRef.current?.(finalText.trim())
    }
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  const stop = () => recRef.current?.stop()

  useEffect(() => () => recRef.current?.abort(), [])

  return { supported: Boolean(Recognition), listening, interim, error, start, stop }
}
