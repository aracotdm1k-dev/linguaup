import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { TopBar, BottomNav } from './Navbar'

// Barcha sahifalar uchun umumiy karkas.
// <Outlet /> — joriy marshrut sahifasi shu yerga chiziladi.
export default function Layout() {
  const { pathname } = useLocation()

  // Sahifa almashganda tepaga qaytish
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:pb-12">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
