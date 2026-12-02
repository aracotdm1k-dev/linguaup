import { tr } from '../i18n/core'

// Kun vaqtiga qarab salomlashish
export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return tr("Xayrli tun")
  if (h < 12) return tr("Xayrli tong")
  if (h < 18) return tr("Xayrli kun")
  return tr("Xayrli kech")
}

// Imtihongacha necha kun qoldi (o'tgan bo'lsa — null)
export function daysUntil(isoDate, today = new Date()) {
  if (!isoDate) return null
  const target = new Date(isoDate + 'T00:00:00')
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const diff = Math.round((target - start) / 86400000)
  return diff >= 0 ? diff : null
}
