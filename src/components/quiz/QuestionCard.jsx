import Card from '../ui/Card'
import OptionButton from './OptionButton'
import { useT } from '../../hooks/useT'

// Savol + variantlar. Test davomida ham, natija tahlilida ham ishlatiladi:
// reveal=true bo'lsa to'g'ri/noto'g'ri javoblar bo'yaladi va tanlab bo'lmaydi.
export default function QuestionCard({ question, number, selected, onSelect, reveal = false }) {
  const { t } = useT()
  const stateFor = (i) => {
    if (reveal) {
      if (i === question.answer) return 'correct'
      if (i === selected) return 'wrong'
      return 'idle'
    }
    return i === selected ? 'selected' : 'idle'
  }

  return (
    <Card>
      {number != null && (
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{t("Savol")} {number}</p>
      )}
      <h2 className="mb-4 text-lg font-semibold leading-snug" lang="en">
        {question.question}
      </h2>
      <div className="space-y-2.5">
        {question.options.map((opt, i) => (
          <OptionButton
            key={opt}
            index={i}
            text={opt}
            state={stateFor(i)}
            disabled={reveal}
            onClick={() => onSelect?.(i)}
          />
        ))}
      </div>
    </Card>
  )
}
