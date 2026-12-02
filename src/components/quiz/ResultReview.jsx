import { useState } from 'react'
import QuestionCard from './QuestionCard'
import Card from '../ui/Card'
import { useT } from '../../hooks/useT'

// Test natijasidan keyingi xatolar tahlili.
// Har bir savol: tanlangan javob, to'g'ri javob va o'zbekcha izoh.
export default function ResultReview({ details }) {
  const { t } = useT()
  const [onlyMistakes, setOnlyMistakes] = useState(true)
  const mistakes = details.filter((d) => !d.isCorrect)
  const list = onlyMistakes ? mistakes : details

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{t("Javoblar tahlili")}</h2>
        <div className="flex rounded-xl bg-slate-100 p-1 text-sm dark:bg-slate-800">
          {[
            [true, t("Xatolar ({length})", { length: mistakes.length })],
            [false, t("Hammasi ({length})", { length: details.length })],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => setOnlyMistakes(value)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                onlyMistakes === value ? 'bg-white shadow-sm dark:bg-slate-700' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Card className="text-center text-emerald-700 dark:text-emerald-300">
          {t("Ajoyib! Birorta ham xato yo'q 🎉")}
        </Card>
      ) : (
        <div className="space-y-4">
          {list.map((d) => (
            <div key={d.id}>
              <QuestionCard question={d} number={details.indexOf(d) + 1} selected={d.selected} reveal />
              <div
                className={`-mt-2 rounded-b-2xl px-5 pb-4 pt-5 text-sm ${
                  d.isCorrect
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200'
                }`}
              >
                {d.selected === null && <p className="mb-1 font-semibold">{t("Javob berilmagan.")}</p>}
                <p>
                  <span className="font-semibold">{t("To'g'ri javob:")} </span>
                  <span lang="en">{d.options[d.answer]}</span>
                </p>
                {d.explanation && (
                  <p className="mt-1">
                    <span className="font-semibold">{t("Izoh:")} </span>
                    {t(d.explanation)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
