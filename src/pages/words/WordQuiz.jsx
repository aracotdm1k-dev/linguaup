import { useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import ProgressBar from '../../components/ui/ProgressBar'
import BackLink from '../../components/ui/BackLink'
import FinishCard from '../../components/ui/FinishCard'
import OptionButton from '../../components/quiz/OptionButton'
import LevelBar from '../../components/flashcards/LevelBar'
import SpeakButton from '../../components/flashcards/SpeakButton'
import { wordsByLevel } from '../../data/words'
import { buildWordQuiz } from '../../utils/wordQuiz'
import { useLevel } from '../../hooks/useLevel'
import { saveReview } from '../../services/vocabService'
import { reward, XP } from '../../services/rewardService'
import { useT } from '../../hooks/useT'
import { wordMeaning } from '../../utils/wordText'

// "Tarjimani tanlang" testi: har javobdan keyin darhol natija ko'rsatiladi
export default function WordQuiz() {
  const { t, lang } = useT()
  const [level, setLevel] = useLevel()
  const [questions, setQuestions] = useState(() => buildWordQuiz(wordsByLevel[level], 10, lang))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null) // tanlangan variant id
  const [correct, setCorrect] = useState(0)
  const [streak, setStreak] = useState(0) // ketma-ket to'g'ri javoblar
  const [done, setDone] = useState(false)

  const restart = (l = level) => {
    setQuestions(buildWordQuiz(wordsByLevel[l], 10, lang))
    setIndex(0)
    setPicked(null)
    setCorrect(0)
    setStreak(0)
    setDone(false)
  }

  const q = questions[index]

  const choose = async (optionId) => {
    if (picked) return
    setPicked(optionId)
    const ok = optionId === q.answerId
    setCorrect((c) => c + (ok ? 1 : 0))
    setStreak((s) => (ok ? s + 1 : 0))
    await saveReview(q.word.id, ok) // natija SRS ga ham yoziladi
  }

  const next = async () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      setPicked(null)
    } else {
      setDone(true)
      await reward(correct * XP.WORD_PRACTICE + 5, { label: t("So'z testi yakunlandi") })
    }
  }

  const stateFor = (opt) => {
    if (!picked) return 'idle'
    if (opt.id === q.answerId) return 'correct'
    if (opt.id === picked) return 'wrong'
    return 'idle'
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to="/words">{t("So'zlar")}</BackLink>
      <PageHeader title={t("So'z testi")} subtitle={t("To'g'ri tarjimani tanlang")}>
        <LevelBar
          value={level}
          onChange={(l) => {
            setLevel(l)
            restart(l)
          }}
        />
      </PageHeader>

      {done ? (
        <FinishCard correct={correct} total={questions.length} xp={correct * XP.WORD_PRACTICE + 5} onRetry={() => restart()} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <ProgressBar value={index} max={questions.length} />
            <span className="shrink-0 tabular-nums">
              {index + 1}/{questions.length}
            </span>
            {streak >= 2 && <span className="shrink-0 font-bold text-orange-500">🔥 {streak}</span>}
          </div>

          <Card className="py-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {q.promptLang === 'en' ? t("O'zbekcha tarjimasi qaysi?") : t("Inglizchasi qaysi?")}
            </p>
            <div className="mt-2 flex items-center justify-center gap-1">
              <p className="text-3xl font-extrabold" lang={q.promptLang}>
                {q.prompt}
              </p>
              {q.promptLang === 'en' && <SpeakButton text={q.prompt} />}
            </div>
          </Card>

          <div className="space-y-2.5">
            {q.options.map((opt, i) => (
              <OptionButton key={opt.id} index={i} text={opt.text} state={stateFor(opt)} disabled={Boolean(picked)} onClick={() => choose(opt.id)} />
            ))}
          </div>

          {picked && (
            <div className="flex items-center justify-between gap-3">
              <p className={`text-sm font-semibold ${picked === q.answerId ? 'text-emerald-600' : 'text-rose-600'}`}>
                {picked === q.answerId ? t("To'g'ri! ✓") : `${q.word.word} — ${wordMeaning(q.word, lang)}`}
              </p>
              <Button onClick={next}>
                {index + 1 < questions.length ? t("Keyingi") : t("Natija")}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
