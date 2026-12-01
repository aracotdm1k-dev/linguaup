import { useEffect, useRef, useState } from 'react'

// Teskari sanoq taymeri.
// setInterval har doim ham aniq ishlamaydi (masalan, tab fonda bo'lsa),
// shuning uchun qolgan vaqtni tugash vaqtidan (endAt) hisoblaymiz.
export function useTimer(totalSeconds, { onExpire, running = true } = {}) {
  const [remaining, setRemaining] = useState(totalSeconds)
  const onExpireRef = useRef(onExpire)

  // Eng so'nggi onExpire funksiyasini ref'da saqlaymiz — effektni qayta ishga tushirmaslik uchun
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!running || !totalSeconds) return
    const endAt = Date.now() + totalSeconds * 1000
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endAt - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) {
        clearInterval(id)
        onExpireRef.current?.()
      }
    }, 250)
    return () => clearInterval(id)
  }, [running, totalSeconds])

  return remaining
}
