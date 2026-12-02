// ─────────────────────────────────────────────────────────────
// Akkaunt yordamchilari: parol shifrlash, sessiya cookie, so'rovlar chegarasi.
//
// Xavfsizlik qoidalari:
//  • Parol hech qachon oddiy matn sifatida saqlanmaydi — scrypt (sekin shifrlash)
//    + har bir foydalanuvchi uchun tasodifiy "tuz" (salt).
//  • Sessiya tokeni brauzerga HttpOnly cookie sifatida beriladi (JavaScript uni
//    o'qiy olmaydi); bazada esa tokenning faqat hash'i saqlanadi.
//  • Login urinishlari soni cheklangan (parolni taxmin qilib topishdan himoya).
// ─────────────────────────────────────────────────────────────
import crypto from 'node:crypto'
import { promisify } from 'node:util'
import { redis, getJSON } from './redis.js'

const scrypt = promisify(crypto.scrypt)
const COOKIE = 'lu_session'
export const SESSION_TTL = 60 * 60 * 24 * 30 // 30 kun

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/
export const normalizeUsername = (v) => String(v ?? '').trim().toLowerCase()
export const validPassword = (v) => typeof v === 'string' && v.length >= 8 && v.length <= 128

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const key = await scrypt(password, salt, 64)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  const [saltHex, keyHex] = String(stored).split(':')
  const expected = Buffer.from(keyHex || '', 'hex')
  const key = await scrypt(password, Buffer.from(saltHex || '', 'hex'), 64)
  return key.length === expected.length && crypto.timingSafeEqual(key, expected)
}

// Mavjud bo'lmagan foydalanuvchi uchun ham xuddi shuncha vaqt sarflaymiz —
// aks holda javob tezligidan "bunday username yo'q" deb bilib olish mumkin.
let dummyHash
export async function burnTime(password) {
  dummyHash ??= await hashPassword('dummy-password')
  await verifyPassword(password, dummyHash)
}

// ── Sessiya ──────────────────────────────────────────────────
export async function createSession(req, res, username) {
  const token = crypto.randomBytes(32).toString('hex')
  await redis('SET', `sess:${sha(token)}`, username, 'EX', SESSION_TTL)
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL}${secure}`)
}

function readToken(req) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === COOKIE) return v.join('=')
  }
  return null
}

// Cookie bo'yicha foydalanuvchi nomini qaytaradi (yoki null)
export async function sessionUser(req) {
  const token = readToken(req)
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null
  return (await redis('GET', `sess:${sha(token)}`)) || null
}

export async function destroySession(req, res) {
  const token = readToken(req)
  if (token && /^[a-f0-9]{64}$/.test(token)) await redis('DEL', `sess:${sha(token)}`)
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`)
}

// ── So'rovlar chegarasi: `windowSec` soniyada ko'pi bilan `max` marta ──
export async function allow(key, max, windowSec) {
  const n = Number(await redis('INCR', key))
  if (n === 1) await redis('EXPIRE', key, windowSec)
  return n <= max
}

export const clientIp = (req) =>
  String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'

export const getUser = (username) => getJSON(`user:${username}`)
