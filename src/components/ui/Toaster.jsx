import { useEffect, useState } from 'react'

// Ekranning yuqori qismida chiqadigan bildirishnomalar (XP, nishon, level).
// Har qanday joydan: toast({ kind, title, text }) — services/rewardService.js
const styles = {
  xp: 'from-brand-600 to-indigo-600',
  level: 'from-amber-500 to-orange-600',
  badge: 'from-emerald-500 to-teal-600',
  info: 'from-slate-700 to-slate-900',
}

let nextId = 1

export default function Toaster() {
  const [items, setItems] = useState([])

  useEffect(() => {
    const onToast = (e) => {
      const id = nextId++
      setItems((list) => [...list, { id, ...e.detail }])
      // 3.5 soniyadan keyin avtomatik yo'qoladi
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3500)
    }
    window.addEventListener('linguaup:toast', onToast)
    return () => window.removeEventListener('linguaup:toast', onToast)
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-4"
      aria-live="polite"
    >
      {items.map((t) => (
        <div
          key={t.id}
          className={`toast-in pointer-events-auto w-full max-w-sm rounded-2xl bg-gradient-to-r px-4 py-3 text-white shadow-xl ${styles[t.kind] ?? styles.info}`}
        >
          <p className="font-bold">{t.title}</p>
          {t.text && <p className="text-sm text-white/85">{t.text}</p>}
        </div>
      ))}
    </div>
  )
}
