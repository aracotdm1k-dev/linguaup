import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import QuizRunner from '../components/quiz/QuizRunner'
import ResultReview from '../components/quiz/ResultReview'
import { placementQuestions, PLACEMENT_DURATION } from '../data/placementTest'
import { LEVELS } from '../data/words'
import { prepareQuestions, grade } from '../utils/quiz'
import { evaluatePlacement } from '../utils/cefr'
import { savePlacementResult, getLatestPlacement } from '../services/testService'
import { setLastLevel } from '../services/vocabService'
import { reward, XP } from '../services/rewardService'
import { shortDate } from '../utils/date'
import { useT } from '../hooks/useT'

export default function PlacementTest() {
  const { t } = useT()
  const navigate = useNavigate()
  const [phase, setPhase] = useState('intro') // intro → running → done
  const [questions, setQuestions] = useState([])
  const [result, setResult] = useState(null)
  const [previous, setPrevious] = useState(null)

  useEffect(() => {
    getLatestPlacement().then(setPrevious)
  }, [])

  const start = () => {
    setQuestions(prepareQuestions(placementQuestions))
    setPhase('running')
  }

  const handleFinish = async (answers) => {
    const graded = grade(questions, answers)
    const evaluation = evaluatePlacement(graded.correct, graded.total)

    // Har bir daraja bo'yicha nechta to'g'ri javob (qayerda zaiflik borligini ko'rsatish uchun)
    const byLevel = Object.fromEntries(
      LEVELS.map((l) => {
        const qs = graded.details.filter((d) => d.level === l)
        return [l, { correct: qs.filter((d) => d.isCorrect).length, total: qs.length }]
      }),
    )

    setResult({ ...graded, ...evaluation, byLevel })
    setPhase('done')
    window.scrollTo(0, 0)
    await savePlacementResult({
      level: evaluation.level,
      band: evaluation.band,
      correct: graded.correct,
      total: graded.total,
    })
    await reward(XP.PLACEMENT_DONE + graded.correct, { label: t("Daraja testi yakunlandi") })
  }

  // Tavsiya etilgan darajadagi so'zlarni yodlashga o'tish
  const goToWords = () => {
    setLastLevel(result.level)
    navigate('/words/cards')
  }

  return (
    <div>
      <PageHeader title={t("Daraja aniqlash testi")} subtitle={t("Grammatika va lug'at bo'yicha 20 ta savol")} />

      {phase === 'intro' && (
        <Card className="mx-auto max-w-xl">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Icon name="target" className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold">{t("Ingliz tili darajangizni bilib oling")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>{t("📝 20 ta savol: osondan qiyinga qarab (A1 → C1)")}</li>
            <li>{t("⏱️ Vaqt:")} {PLACEMENT_DURATION / 60} {t("daqiqa")}</li>
            <li>{t("🎯 Natija: CEFR darajasi (A1–C1) va taxminiy IELTS bandi")}</li>
            <li>{t("🤔 Bilmasangiz, taxmin qilmang — savolni o'tkazib yuboring. Natija aniqroq chiqadi.")}</li>
          </ul>
          {previous && (
            <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm dark:bg-slate-800">
              {t("Oldingi natijangiz (")}{shortDate(previous.date)}): <b>{previous.level}</b>, IELTS ~{previous.band}
            </p>
          )}
          <Button onClick={start} size="lg" className="mt-6 w-full">
            {t("Testni boshlash")}
          </Button>
        </Card>
      )}

      {phase === 'running' && (
        <QuizRunner questions={questions} duration={PLACEMENT_DURATION} onFinish={handleFinish} />
      )}

      {phase === 'done' && result && (
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Asosiy natija */}
          <Card className="overflow-hidden !p-0">
            <div className="bg-gradient-to-br from-brand-600 to-indigo-700 px-6 py-8 text-center text-white">
              <p className="text-sm uppercase tracking-wider text-brand-100">{t("Sizning darajangiz")}</p>
              <p className="mt-2 text-6xl font-extrabold">{result.level}</p>
              <p className="mt-2 text-brand-100">
                {t("Taxminiy IELTS:")} <b className="text-white">{result.band}</b> · {result.correct}/{result.total} {t("to'g'ri")}
              </p>
            </div>
            <div className="p-5">
              <p className="text-slate-600 dark:text-slate-300">{result.description}</p>

              {/* Darajalar bo'yicha natija */}
              <div className="mt-5 grid grid-cols-5 gap-2 text-center">
                {LEVELS.map((l) => {
                  const s = result.byLevel[l]
                  const ok = s.correct >= Math.ceil(s.total / 2)
                  return (
                    <div
                      key={l}
                      className={`rounded-xl py-2 ${
                        ok
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <p className="text-sm font-bold">{l}</p>
                      <p className="text-xs">
                        {s.correct}/{s.total}
                      </p>
                    </div>
                  )
                })}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {t("* Bu rasmiy IELTS natijasi emas — faqat qayerdan boshlashni aniqlash uchun taxmin.")}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={goToWords}>
                  {result.level} {t("so'zlarini yodlash")}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </Button>
                <Button to="/practice" variant="secondary">
                  {t("Mashq testlari")}
                </Button>
                <Button variant="ghost" onClick={start}>
                  <Icon name="refresh" className="h-4 w-4" /> {t("Qayta topshirish")}
                </Button>
              </div>
            </div>
          </Card>

          <ResultReview details={result.details} />
        </div>
      )}
    </div>
  )
}
