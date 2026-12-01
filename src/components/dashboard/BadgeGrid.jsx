import { ACHIEVEMENTS } from '../../utils/achievements'

// Barcha nishonlar: ochilganlari rangli, qolganlari kulrang
export default function BadgeGrid({ unlocked = [] }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {ACHIEVEMENTS.map((a) => {
        const on = unlocked.includes(a.id)
        return (
          <div
            key={a.id}
            title={`${a.title} — ${a.text}`}
            className={`rounded-xl p-3 text-center transition ${
              on ? 'bg-amber-50 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30' : 'bg-slate-100 opacity-50 grayscale dark:bg-slate-800'
            }`}
          >
            <p className="text-2xl" aria-hidden="true">
              {a.icon}
            </p>
            <p className="mt-1 text-[11px] font-semibold leading-tight">{a.title}</p>
            <p className="sr-only">{on ? 'ochilgan' : 'yopiq'}: {a.text}</p>
          </div>
        )
      })}
    </div>
  )
}
