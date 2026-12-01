import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Flashcards from './pages/Flashcards'
import Practice from './pages/Practice'
import PracticeTest from './pages/PracticeTest'
import PlacementTest from './pages/PlacementTest'

// Dashboard grafik kutubxonasini (Recharts, ~400 KB) ishlatadi.
// lazy() bilan u alohida faylga ajraladi va faqat sahifa ochilganda yuklanadi.
const Dashboard = lazy(() => import('./pages/Dashboard'))

const PageLoader = () => <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/:testId" element={<PracticeTest />} />
        <Route path="/placement" element={<PlacementTest />} />
        <Route
          path="/dashboard"
          element={
            <Suspense fallback={<PageLoader />}>
              <Dashboard />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
