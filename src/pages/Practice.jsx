import { useEffect, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import TestCard from '../components/quiz/TestCard'
import { practiceTests, TEST_TYPES } from '../data/practiceTests'
import { getBestScores } from '../services/testService'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import { useT } from '../hooks/useT'
import { tx } from '../i18n/core'

// Ko'nikmalar bo'yicha bo'limlar
const SKILLS = [
  { to: '/listening', icon: 'headphones', title: 'Listening', text: tx("Diktant"), color: 'from-sky-500 to-blue-600' },
  { to: '/writing', icon: 'pen', title: 'Writing', text: tx("Essay + tahlil"), color: 'from-violet-500 to-purple-600' },
  { to: '/speaking', icon: 'mic', title: 'Speaking', text: tx("Savol + yozuv"), color: 'from-rose-500 to-pink-600' },
  { to: '/speaking/ai', icon: 'bolt', title: tx("AI suhbat"), text: tx("Jonli suhbat"), color: 'from-fuchsia-500 to-pink-600' },
  { to: '/grammar', icon: 'book', title: tx("Grammatika"), text: tx("Qo'llanma"), color: 'from-emerald-500 to-teal-600' },
  { to: '/placement', icon: 'target', title: tx("Daraja testi"), text: tx("CEFR + IELTS"), color: 'from-amber-500 to-orange-600' },
]

const FILTERS = [['all', tx("Hammasi")], ...Object.entries(TEST_TYPES).map(([k, v]) => [k, v.label])]

export default function Practice() {
  const { t } = useT()
  const [filter, setFilter] = useState('all')
  const [best, setBest] = useState({})

  useEffect(() => {
    getBestScores().then(setBest)
  }, [])

  const tests = filter === 'all' ? practiceTests : practiceTests.filter((t) => t.type === filter)

  return (
    <div>
      <PageHeader title={t("Mashqlar")} subtitle={t("To'rtta ko'nikma va vaqtga qarshi testlar")} />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SKILLS.map((s) => (
          <Link key={s.to} to={s.to} className="group">
            <Card className="h-full !p-4 transition group-hover:-translate-y-0.5 group-hover:shadow-md">
              <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-white ${s.color}`}>
                <Icon name={s.icon} className="h-5 w-5" />
              </div>
              <p className="font-bold">{t(s.title)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t(s.text)}</p>
            </Card>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 text-xl font-bold">{t("Testlar")}</h2>

      {/* Turi bo'yicha filtr */}
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === key
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
            }`}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tests.map((t) => (
          <TestCard key={t.id} test={t} best={best[t.id]} />
        ))}
      </div>
    </div>
  )
}
