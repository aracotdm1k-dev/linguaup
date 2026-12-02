import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context'
import { LANGS, translate, setCurrentLang, loadDict, tx } from './core'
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

  // Boshqa tilda ochilganda lug'at yuklanguncha sahifa ko'rsatilmaydi (o'zbekcha "chaqnash" bo'lmasligi uchun)
  const [ready, setReady] = useState(lang === 'uz')
  useEffect(() => {
    loadDict(lang).then(() => setReady(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setLang = useCallback(async (code) => {
    await loadDict(code) // avval lug'at, keyin almashtiramiz
    setCurrentLang(code)
    writeText('lang', code)
    setLangState(code)
  }, [])

  // <html lang="..."> va sahifa sarlavhasi — tilga qarab
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = translate(lang, tx('LinguaUp — Ingliz tili mashqlari'))
  }, [lang])

  // t funksiyasi til o'zgarganda yangilanadi → komponentlar qayta chiziladi
  const value = useMemo(() => ({ lang, setLang, t: (key, params) => translate(lang, key, params) }), [lang, setLang])

  if (!ready) return null
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
