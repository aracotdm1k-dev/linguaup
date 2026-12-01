import { useEffect, useState } from 'react'
import { writeText } from '../services/storage'

// Qorong'i / yorug' rejimni boshqaruvchi hook.
// Boshlang'ich qiymat index.html dagi skript qo'ygan klassdan olinadi.
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    writeText('theme', theme)
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggle }
}
