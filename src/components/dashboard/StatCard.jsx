import Card from '../ui/Card'

// Kichik statistika kartasi: katta raqam + izoh
export default function StatCard({ icon, label, value, hint, accent = 'text-brand-600 dark:text-brand-400' }) {
  return (
    <Card className="!p-4">
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="text-lg" aria-hidden="true">
          {icon}
        </span>
        {label}
      </div>
      <p className={`mt-2 text-3xl font-extrabold tabular-nums ${accent}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </Card>
  )
}
