import { useEffect, useState } from 'react'

// Oddiy sekundomer: running=true bo'lganda 0 dan sanaydi
export function useStopwatch(running) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    setSeconds(0)
    const start = Date.now()
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 250)
    return () => clearInterval(id)
  }, [running])
  return seconds
}
