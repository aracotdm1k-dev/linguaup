import Button from './Button'
import Icon from './Icon'

// Sahifa tepasidagi "orqaga" havolasi
export default function BackLink({ to, children }) {
  return (
    <Button to={to} variant="ghost" size="sm" className="-ml-3 mb-2">
      <Icon name="arrowLeft" className="h-4 w-4" /> {children}
    </Button>
  )
}
