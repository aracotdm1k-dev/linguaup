import { tx } from '../../i18n/core'

// Navigatsiya bandlari bitta joyda.
// sidebar — kompyuterdagi yon panel guruhlari; mobile — telefondagi pastki 5 ta band.
export const sidebarGroups = [
  {
    title: tx("Asosiy"),
    items: [
      { to: '/', label: tx("Bugun"), icon: 'home' },
      { to: '/dashboard', label: tx("Natijalar"), icon: 'chart' },
    ],
  },
  {
    title: tx("O'rganish"),
    items: [
      { to: '/words', label: tx("So'zlar"), icon: 'cards' },
      { to: '/dictionary', label: tx("Lug'atim"), icon: 'star' },
      { to: '/grammar', label: tx("Grammatika"), icon: 'book' },
    ],
  },
  {
    title: tx("Mashq"),
    items: [
      { to: '/practice', label: tx("Testlar"), icon: 'test' },
      { to: '/listening', label: 'Listening', icon: 'headphones' },
      { to: '/writing', label: 'Writing', icon: 'pen' },
      { to: '/speaking', label: 'Speaking', icon: 'mic' },
      { to: '/speaking/ai', label: tx("AI suhbat"), icon: 'bolt' },
      { to: '/placement', label: tx("Daraja testi"), icon: 'target' },
    ],
  },
]

export const mobileItems = [
  { to: '/', label: tx("Bugun"), icon: 'home' },
  { to: '/words', label: tx("So'zlar"), icon: 'cards' },
  { to: '/practice', label: tx("Mashq"), icon: 'grid', match: ['/practice', '/listening', '/writing', '/speaking', '/placement', '/grammar'] },
  { to: '/dashboard', label: tx("Natijalar"), icon: 'chart' },
  { to: '/profile', label: tx("Profil"), icon: 'user' },
]
