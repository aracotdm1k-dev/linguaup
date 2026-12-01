import Icon from '../ui/Icon'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

// Bitta javob varianti.
// state: "idle" | "selected" | "correct" | "wrong" — rang shunga qarab tanlanadi
const styles = {
  idle: 'ring-slate-200 bg-white hover:ring-brand-300 hover:bg-brand-50/40 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-brand-500/50',
  selected: 'ring-2 ring-brand-500 bg-brand-50 dark:bg-brand-500/10',
  correct: 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-500/10',
  wrong: 'ring-2 ring-rose-500 bg-rose-50 dark:bg-rose-500/10',
}

const badge = {
  idle: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  selected: 'bg-brand-600 text-white',
  correct: 'bg-emerald-600 text-white',
  wrong: 'bg-rose-600 text-white',
}

export default function OptionButton({ index, text, state = 'idle', onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ring-1 transition disabled:cursor-default ${styles[state]}`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${badge[state]}`}>
        {state === 'correct' ? <Icon name="check" className="h-4 w-4" /> : state === 'wrong' ? <Icon name="x" className="h-4 w-4" /> : LETTERS[index]}
      </span>
      <span lang="en">{text}</span>
    </button>
  )
}
