import { useEffect, useRef, useState } from 'react'
import { tr } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Mikrofon orqali ovoz yozish (MediaRecorder API).
// Yozuv faqat brauzer xotirasida turadi — hech qayerga yuborilmaydi.
// ─────────────────────────────────────────────────────────────
export function useRecorder() {
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [error, setError] = useState(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])

  const start = async () => {
    setError(null)
    if (!supported) return setError(tr("Brauzeringiz ovoz yozishni qo'llab-quvvatlamaydi."))
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data)
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        setAudioUrl((old) => {
          if (old) URL.revokeObjectURL(old) // eski yozuv xotiradan tozalanadi
          return URL.createObjectURL(blob)
        })
        stream.getTracks().forEach((t) => t.stop()) // mikrofonni o'chiramiz
      }
      rec.start()
      recorderRef.current = rec
      setRecording(true)
    } catch {
      setError(tr("Mikrofonga ruxsat berilmadi. Brauzer sozlamalarida ruxsat bering."))
    }
  }

  const stop = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    setRecording(false)
  }

  const reset = () => {
    setAudioUrl((old) => {
      if (old) URL.revokeObjectURL(old)
      return null
    })
  }

  // Sahifadan chiqilganda yozuvni to'xtatamiz
  useEffect(() => () => recorderRef.current?.state === 'recording' && recorderRef.current.stop(), [])

  return { supported, recording, audioUrl, error, start, stop, reset }
}
