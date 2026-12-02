import { useContext } from 'react'
import { I18nContext } from '../i18n/context'

// const { t, lang, setLang } = useT()
export function useT() {
  return useContext(I18nContext)
}
