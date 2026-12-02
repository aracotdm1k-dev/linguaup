import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context'
import { LANGS, translate, setCurrentLang } from './core'
import { readText, writeText } from '../services/storage'

const detect = () => {
  const saved = readText('lang')
  return LANGS.some((l) => l.code === saved) ? saved : 'uz'
}

// Tanlangan til butun ilovaga shu yerdan tarqaladi
export default function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const l = detect()
    setCurrentLang(l) // birinchi render'dan oldin
    return l
  })

  const setLang = useCallback((code) => {
    setCurrentLang(code)
    writeText('lang', code)
    setLangState(code)
  }, [])

  // <html lang="..."> — brauzer va ekran o'qigichlar uchun
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // t funksiyasi til o'zgarganda yangilanadi → komponentlar qayta chiziladi
  const value = useMemo(() => ({ lang, setLang, t: (key, params) => translate(lang, key, params) }), [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
