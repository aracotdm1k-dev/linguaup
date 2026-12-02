// ─────────────────────────────────────────────────────────────
// Akkaunt servisi: serverdagi /api/auth bilan gaplashadi.
// Natija: { ok, user?, error? } — error kodlari tilga qarab ko'rsatiladi (pages/Login.jsx).
// ─────────────────────────────────────────────────────────────
import { api } from './apiClient'

const shape = ({ json }) => ({ ok: Boolean(json.ok), user: json.user ?? null, error: json.error })

export const getMe = async () => shape(await api('/api/auth'))
export const register = async (username, password) => shape(await api('/api/auth', { method: 'POST', body: { action: 'register', username, password } }))
export const login = async (username, password) => shape(await api('/api/auth', { method: 'POST', body: { action: 'login', username, password } }))
export const logout = async () => shape(await api('/api/auth', { method: 'POST', body: { action: 'logout' } }))
