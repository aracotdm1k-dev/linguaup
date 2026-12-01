// Foydalanuvchi profili: ism, maqsadli IELTS bali, imtihon sanasi
import { readJSON, writeJSON } from './storage'

const KEY = 'profile'
const DEFAULT = { name: '', targetBand: '6.5', examDate: '', onboarded: false }

export async function getProfile() {
  return { ...DEFAULT, ...readJSON(KEY, {}) }
}

export async function saveProfile(patch) {
  const next = { ...(await getProfile()), ...patch }
  writeJSON(KEY, next)
  return next
}
