import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts'
import ChartTooltip from './ChartTooltip'
import { addDays, dateKey, localeOf } from '../../utils/date'
import { useT } from '../../hooks/useT'

// So'nggi 7 kunda yodlangan so'zlar (ustunli grafik).
// Kunlik maqsadga yetgan kunlar yashil rangda.
export default function WeekChart({ days, goal }) {
  const { t, lang } = useT()
  const weekday = new Intl.DateTimeFormat(localeOf(lang), { weekday: 'short' })
  const today = new Date()
  const data = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6)
    const words = days[dateKey(d)]?.words ?? 0
    return { label: i === 6 ? t("Bugun") : weekday.format(d), words }
  })

  return (
    <div className="h-40 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: 'rgba(148,163,184,0.12)' }}
            content={<ChartTooltip render={(d) => <p>{d.label}: <b>{d.words}</b> {t("ta so'z")}</p>} />}
          />
          <Bar dataKey="words" radius={[6, 6, 6, 6]} minPointSize={3}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.words >= goal ? '#10b981' : d.words > 0 ? '#3b6ef6' : '#cbd5e1'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
