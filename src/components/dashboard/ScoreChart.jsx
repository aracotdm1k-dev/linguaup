import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import ChartTooltip from './ChartTooltip'
import { shortDate } from '../../utils/date'
import { useT } from '../../hooks/useT'

// Test natijalari tarixi grafigi (foizda).
// Ranglar "currentColor" orqali Tailwind klassidan olinadi — dark mode'da ham to'g'ri ko'rinadi.
export default function ScoreChart({ results }) {
  const { t } = useT()
  const data = results.map((r, i) => ({
    n: i + 1,
    percent: r.percent,
    title: t(r.title),
    date: shortDate(r.date),
  }))

  return (
    <div className="h-56 w-full text-slate-200 dark:text-slate-800">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="currentColor" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="n" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            unit="%"
          />
          <Tooltip
            cursor={{ stroke: '#94a3b8', strokeDasharray: '3 3' }}
            content={
              <ChartTooltip
                render={(d) => (
                  <>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{d.title}</p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {d.date} · <b className="text-brand-600 dark:text-brand-400">{d.percent}%</b>
                    </p>
                  </>
                )}
              />
            }
          />
          <Line
            type="monotone"
            dataKey="percent"
            stroke="#3b6ef6"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#3b6ef6', strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
