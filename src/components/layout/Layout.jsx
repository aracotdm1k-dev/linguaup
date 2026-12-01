import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { TopBar, Sidebar, BottomNav } from './Navbar'
import Toaster from '../ui/Toaster'

// Barcha sahifalar uchun umumiy karkas:
// kompyuterda — chap yon panel, telefonda — tepa va pastki panel.
export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen">
      <Sidebar />
      <TopBar />
      {/* lg:pl-64 — yon panel egallagan joy */}
      <div className="lg:pl-64">
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 lg:px-8 lg:pb-12 lg:pt-8">
          <Outlet />
        </main>
      </div>
      <BottomNav />
      <Toaster />
    </div>
  )
}
