// Doira shaklidagi foiz ko'rsatkichi (SVG)
export default function ScoreRing({ percent, size = 120, label }) {
  const r = 52
  const circumference = 2 * Math.PI * r
  const color = percent >= 80 ? 'text-emerald-500' : percent >= 50 ? 'text-amber-500' : 'text-rose-500'
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} strokeWidth="10" className="fill-none stroke-slate-200 dark:stroke-slate-800" />
        <circle
          cx="60"
          cy="60"
          r={r}
          strokeWidth="10"
          strokeLinecap="round"
          stroke="currentColor"
          className={`fill-none transition-all duration-700 ${color}`}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-2xl font-extrabold">{label ?? `${percent}%`}</p>
        </div>
      </div>
    </div>
  )
}
