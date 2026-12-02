import { useTheme } from '../../hooks/useTheme'
import Icon from '../ui/Icon'
import { useT } from '../../hooks/useT'

export default function ThemeToggle() {
  const { t } = useT()
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      aria-label={isDark ? t("Yorug' rejimga o'tish") : t("Qorong'i rejimga o'tish")}
      title={isDark ? t("Yorug' rejim") : t("Qorong'i rejim")}
    >
      <Icon name={isDark ? 'sun' : 'moon'} />
    </button>
  )
}
