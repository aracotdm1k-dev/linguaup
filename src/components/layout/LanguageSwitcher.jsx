import { LANGS } from '../../i18n/core'
import { useT } from '../../hooks/useT'

// UZ / RU / EN tanlagich. compact — faqat kod ("UZ"), aks holda bayroq + nom
export default function LanguageSwitcher({ compact = false }) {
  const { lang, setLang, t } = useT()
  return (
    <div className="inline-flex rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800" role="radiogroup" aria-label={t('Til')}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={l.code === lang}
          onClick={() => setLang(l.code)}
          title={l.label}
          className={`rounded-lg px-1.5 py-1 text-xs font-bold transition sm:px-2 ${
            l.code === lang ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {compact ? l.short : `${l.flag} ${l.short}`}
        </button>
      ))}
    </div>
  )
}
