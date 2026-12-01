import { useEffect, useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import TestCard from '../components/quiz/TestCard'
import { practiceTests, TEST_TYPES } from '../data/practiceTests'
import { getBestScores } from '../services/testService'

const FILTERS = [['all', 'Hammasi'], ...Object.entries(TEST_TYPES).map(([k, v]) => [k, v.label])]

export default function Practice() {
  const [filter, setFilter] = useState('all')
  const [best, setBest] = useState({})

  useEffect(() => {
    getBestScores().then(setBest)
  }, [])

  const tests = filter === 'all' ? practiceTests : practiceTests.filter((t) => t.type === filter)

  return (
    <div>
      <PageHeader title="Mashq testlari" subtitle="Vaqtga qarshi ishlang va har bir xatoning izohini o'qing." />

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
            {label}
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
