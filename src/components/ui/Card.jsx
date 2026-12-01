// Oddiy oq (qorong'i rejimda to'q) quti — ko'p joyda ishlatiladi.
export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
