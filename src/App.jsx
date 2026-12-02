import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Welcome from './pages/Welcome'
import Profile from './pages/Profile'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import WordsHub from './pages/words/WordsHub'
import Flashcards from './pages/Flashcards'
import WordQuiz from './pages/words/WordQuiz'
import WordSpell from './pages/words/WordSpell'
import WordMatch from './pages/words/WordMatch'
import Dictionary from './pages/Dictionary'
import Practice from './pages/Practice'
import PracticeTest from './pages/PracticeTest'
import PlacementTest from './pages/PlacementTest'
import Listening from './pages/Listening'
import WritingList from './pages/WritingList'
import WritingEditor from './pages/WritingEditor'
import Speaking from './pages/Speaking'
import Grammar from './pages/Grammar'
import AiChat from './pages/AiChat'

// Dashboard grafik kutubxonasini (Recharts, ~400 KB) ishlatadi.
// lazy() bilan u alohida faylga ajraladi va faqat sahifa ochilganda yuklanadi.
const Dashboard = lazy(() => import('./pages/Dashboard'))

const PageLoader = () => <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />

        {/* So'zlar */}
        <Route path="/words" element={<WordsHub />} />
        <Route path="/words/cards" element={<Flashcards />} />
        <Route path="/words/quiz" element={<WordQuiz />} />
        <Route path="/words/spell" element={<WordSpell />} />
        <Route path="/words/match" element={<WordMatch />} />
        <Route path="/dictionary" element={<Dictionary />} />
        {/* Eski manzil — yangi joyga yo'naltiramiz */}
        <Route path="/flashcards" element={<Navigate to="/words/cards" replace />} />

        {/* Mashqlar */}
        <Route path="/practice" element={<Practice />} />
        <Route path="/practice/:testId" element={<PracticeTest />} />
        <Route path="/placement" element={<PlacementTest />} />
        <Route path="/listening" element={<Listening />} />
        <Route path="/writing" element={<WritingList />} />
        <Route path="/writing/:promptId" element={<WritingEditor />} />
        <Route path="/speaking" element={<Speaking />} />
        <Route path="/speaking/ai" element={<AiChat />} />
        <Route path="/grammar" element={<Grammar />} />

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
