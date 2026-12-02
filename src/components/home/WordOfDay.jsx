import Card from '../ui/Card'
import SpeakButton from '../flashcards/SpeakButton'
import SaveWordButton from '../flashcards/SaveWordButton'
import { wordOfDay } from '../../utils/wordOfDay'
import { useT } from '../../hooks/useT'
import { wordMeaning } from '../../utils/wordText'

export default function WordOfDay() {
  const { t, lang } = useT()
  const w = wordOfDay()
  return (
    <Card className="relative overflow-hidden">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">{t("Kun so'zi ·")} {w.level}</p>
      <div className="mt-2 flex items-center gap-1">
        <h3 className="text-2xl font-extrabold" lang="en">
          {w.word}
        </h3>
        <SpeakButton text={w.word} />
        <SaveWordButton wordId={w.id} className="ml-auto" />
      </div>
      <p className="font-mono text-sm text-slate-500 dark:text-slate-400">{w.ipa}</p>
      <p className="mt-2 font-semibold">{wordMeaning(w, lang)}</p>
      <p className="mt-1 text-sm italic text-slate-500 dark:text-slate-400" lang="en">
        “{w.example}”
      </p>
    </Card>
  )
}
