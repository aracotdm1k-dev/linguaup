import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">Sahifa topilmadi</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Siz qidirgan sahifa mavjud emas.</p>
      <Button to="/" className="mt-6">
        Bosh sahifaga qaytish
      </Button>
    </div>
  )
}
