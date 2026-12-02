import { createContext } from 'react'

// user: { username } | null,  ready: boshlang'ich tekshiruv tugadimi,
// available: server bazasi ulanganmi
export const AuthContext = createContext({
  user: null,
  ready: true,
  available: false,
  sync: { state: 'idle', at: null, error: null },
  login: async () => ({ ok: false }),
  register: async () => ({ ok: false }),
  logout: async () => {},
  syncNow: async () => ({ ok: false }),
})
