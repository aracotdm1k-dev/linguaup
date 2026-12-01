import { allWords } from '../data/words'

// Kun so'zi: sanaga qarab har kuni boshqa so'z (hamma uchun bir xil).
// Qadam 37 — ketma-ket kunlarda turli darajalardan so'z chiqishi uchun.
export function wordOfDay(date = new Date()) {
  const dayNumber = Math.floor(date.getTime() / 86400000)
  return allWords[(dayNumber * 37) % allWords.length]
}
