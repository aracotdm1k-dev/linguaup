import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import SpeakButton from '../components/flashcards/SpeakButton'
import { grammarTopics } from '../data/grammar'
import { useT } from '../hooks/useT'

// Grammatika qo'llanmasi: har bir mavzu ochilib-yopiladi (accordion)
export default function Grammar() {
  const { t } = useT()
  const [open, setOpen] = useState(grammarTopics[0].id)

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={t("Grammatika")} subtitle={t("Qisqa o'zbekcha tushuntirish, formula, misollar va tez-tez uchraydigan xatolar")} />

      <div className="space-y-3">
        {grammarTopics.map((topic) => {
          const isOpen = open === topic.id
          return (
            <Card key={topic.id} className="!p-0">
              <h2>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : topic.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span>
                    <span className="block text-xs font-semibold text-brand-600 dark:text-brand-400">{topic.level}</span>
                    <span className="font-bold">{t(topic.title)}</span>
                  </span>
                  <Icon name="arrowRight" className={`h-5 w-5 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-90' : ''}`} />
                </button>
              </h2>

              {isOpen && (
                <div className="space-y-4 border-t border-slate-100 px-5 pb-5 pt-4 dark:border-slate-800">
                  <p className="text-slate-700 dark:text-slate-300">{t(topic.explain)}</p>

                  <div className="flex flex-wrap gap-2">
                    {topic.formula.map((f) => (
                      <code key={f} className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
                        {f}
                      </code>
                    ))}
                  </div>

                  <ul className="space-y-2">
                    {topic.examples.map(([en, uz]) => (
                      <li key={en} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                        <div className="flex-1">
                          <p className="font-medium" lang="en">
                            {en}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{t(uz)}</p>
                        </div>
                        <SpeakButton text={en} className="!p-1.5" />
                      </li>
                    ))}
                  </ul>

                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <p className="rounded-xl bg-rose-50 p-3 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                      ❌ <span lang="en">{topic.mistake[0]}</span>
                    </p>
                    <p className="rounded-xl bg-emerald-50 p-3 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                      ✅ <span lang="en">{topic.mistake[1]}</span>
                    </p>
                  </div>

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    🔎 <b>{t("Belgilar:")}</b> {t(topic.signals)}
                  </p>

                  <Button to={`/practice/${topic.testId}`} size="sm" variant="secondary">
                    {t("Mavzu bo'yicha test")} <Icon name="arrowRight" className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
