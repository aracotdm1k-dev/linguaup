// Kun vaqtiga qarab salomlashish
export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return 'Xayrli tun'
  if (h < 12) return 'Xayrli tong'
  if (h < 18) return 'Xayrli kun'
  return 'Xayrli kech'
}

// Imtihongacha necha kun qoldi (o'tgan bo'lsa — null)
export function daysUntil(isoDate, today = new Date()) {
  if (!isoDate) return null
  const target = new Date(isoDate + 'T00:00:00')
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const diff = Math.round((target - start) / 86400000)
  return diff >= 0 ? diff : null
}
