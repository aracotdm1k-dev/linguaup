import Card from '../ui/Card'

// Reading matni. Xatboshilar bo'sh qator bilan ajratilgan.
export default function Passage({ passage, className = '' }) {
  return (
    <Card className={className}>
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">Reading matni</p>
      <h2 className="mt-1 text-lg font-bold" lang="en">
        {passage.title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300" lang="en">
        {passage.text.split('\n\n').map((para, i) => (
          <p key={i}>
            <span className="mr-1 text-xs font-bold text-slate-400">{i + 1}.</span>
            {para}
          </p>
        ))}
      </div>
    </Card>
  )
}
