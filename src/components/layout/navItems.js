// Navigatsiya bandlari bitta joyda.
// sidebar — kompyuterdagi yon panel guruhlari; mobile — telefondagi pastki 5 ta band.
export const sidebarGroups = [
  {
    title: 'Asosiy',
    items: [
      { to: '/', label: 'Bugun', icon: 'home' },
      { to: '/dashboard', label: 'Natijalar', icon: 'chart' },
    ],
  },
  {
    title: "O'rganish",
    items: [
      { to: '/words', label: "So'zlar", icon: 'cards' },
      { to: '/dictionary', label: "Lug'atim", icon: 'star' },
      { to: '/grammar', label: 'Grammatika', icon: 'book' },
    ],
  },
  {
    title: 'Mashq',
    items: [
      { to: '/practice', label: 'Testlar', icon: 'test' },
      { to: '/listening', label: 'Listening', icon: 'headphones' },
      { to: '/writing', label: 'Writing', icon: 'pen' },
      { to: '/speaking', label: 'Speaking', icon: 'mic' },
      { to: '/speaking/ai', label: 'AI suhbat', icon: 'bolt' },
      { to: '/placement', label: 'Daraja testi', icon: 'target' },
    ],
  },
]

export const mobileItems = [
  { to: '/', label: 'Bugun', icon: 'home' },
  { to: '/words', label: "So'zlar", icon: 'cards' },
  { to: '/practice', label: 'Mashq', icon: 'grid', match: ['/practice', '/listening', '/writing', '/speaking', '/placement', '/grammar'] },
  { to: '/dashboard', label: 'Natijalar', icon: 'chart' },
  { to: '/profile', label: 'Profil', icon: 'user' },
]
