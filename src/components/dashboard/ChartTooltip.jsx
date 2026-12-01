// Recharts uchun umumiy tooltip (ikkala mavzuda ham o'qiladigan)
export default function ChartTooltip({ active, payload, render }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-white px-3 py-2 text-xs shadow-lg ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      {render(payload[0].payload)}
    </div>
  )
}
