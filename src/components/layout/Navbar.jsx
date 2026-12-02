import { Link, NavLink, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import LanguageSwitcher from './LanguageSwitcher'
import LevelBadge from './LevelBadge'
import Icon from '../ui/Icon'
import { sidebarGroups, mobileItems } from './navItems'
import { useProgress } from '../../hooks/useProgress'
import { useT } from '../../hooks/useT'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-sm text-white shadow-md shadow-brand-600/30">
        LU
      </span>
      <span className="font-display">
        Lingua<span className="text-brand-600 dark:text-brand-400">Up</span>
      </span>
    </Link>
  )
}

// Streak va XP ko'rsatkichi (tepa panelda)
function StatsPills({ progress }) {
  const { t } = useT()
  if (!progress) return null
  return (
    <div className="flex items-center gap-1.5 text-sm font-bold">
      <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-orange-50 px-2 py-1 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400" title={t("Streak (ketma-ket kunlar)")}>
        🔥 {progress.streak}
      </span>
      <span className="hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2 py-1 min-[400px]:flex text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" title={t("Jami XP")}>
        <Icon name="bolt" className="h-3.5 w-3.5" /> {progress.totals.xp}
      </span>
    </div>
  )
}

// Telefon: tepa panel
export function TopBar() {
  const progress = useProgress()
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex h-14 items-center justify-between px-4">
        <Logo />
        <div className="flex items-center gap-1">
          <StatsPills progress={progress} />
          <LanguageSwitcher compact />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

const linkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
  }`

// Kompyuter: chap yon panel
export function Sidebar() {
  const { t } = useT()
  const progress = useProgress()
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/70 bg-white lg:flex dark:border-slate-800 dark:bg-slate-950">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo />
        <ThemeToggle />
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2" aria-label={t("Asosiy menyu")}>
        {sidebarGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t(group.title)}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/' || item.to === '/practice' || item.to === '/speaking'} className={linkCls}>
                  <Icon name={item.icon} className="h-[18px] w-[18px]" />
                  {t(item.label)}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Pastki qism: daraja va profil */}
      <div className="m-3 space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900">
        <LanguageSwitcher compact />
        <LevelBadge level={progress?.level} compact />
        <div className="flex items-center justify-between">
          <StatsPills progress={progress} />
          <NavLink to="/profile" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={t("Profil")}>
            <Icon name="user" className="h-5 w-5" />
          </NavLink>
        </div>
      </div>
    </aside>
  )
}

// Telefon: pastki menyu
export function BottomNav() {
  const { t } = useT()
  const { pathname } = useLocation()
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95"
      aria-label={t("Pastki menyu")}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {mobileItems.map((item) => {
          // "Mashq" bandi bir nechta bo'limda faol ko'rinadi
          const extra = item.match?.some((p) => pathname.startsWith(p))
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2 text-[11px] font-medium ${
                  isActive || extra ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {t(item.label)}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
