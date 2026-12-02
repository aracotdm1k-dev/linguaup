import Icon from '../ui/Icon'
import { useSpeech } from '../../hooks/useSpeech'
import { useT } from '../../hooks/useT'

// Matnni talaffuz qiluvchi kichik tugma
export default function SpeakButton({ text, label, className = '' }) {
  const { t } = useT()
  const aria = label ?? t("Talaffuzni eshitish")
  const { speak, supported } = useSpeech()
  if (!supported) return null
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation() // kartani aylantirib yubormasligi uchun
        speak(text)
      }}
      className={`rounded-full p-2 text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10 ${className}`}
      aria-label={aria}
      title={aria}
    >
      <Icon name="speaker" />
    </button>
  )
}
