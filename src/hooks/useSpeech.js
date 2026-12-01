import { useCallback, useEffect, useState } from 'react'

// Web Speech API orqali inglizcha matnni ovoz chiqarib o'qish.
// Barcha brauzerlar qo'llab-quvvatlamaydi, shuning uchun `supported` ni tekshiramiz.
export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voice, setVoice] = useState(null)

  useEffect(() => {
    if (!supported) return
    // Ovozlar ro'yxati ba'zan kechikib yuklanadi — voiceschanged hodisasini kutamiz
    const pick = () => {
      const voices = window.speechSynthesis.getVoices()
      setVoice(
        voices.find((v) => v.lang === 'en-GB') ||
          voices.find((v) => v.lang?.startsWith('en')) ||
          null,
      )
    }
    pick()
    window.speechSynthesis.addEventListener('voiceschanged', pick)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', pick)
  }, [supported])

  const speak = useCallback(
    (text, rate = 0.9) => {
      if (!supported) return
      window.speechSynthesis.cancel() // oldingi o'qishni to'xtatamiz
      const u = new SpeechSynthesisUtterance(text)
      u.lang = voice?.lang ?? 'en-GB'
      if (voice) u.voice = voice
      u.rate = rate
      window.speechSynthesis.speak(u)
    },
    [supported, voice],
  )

  return { speak, supported }
}
