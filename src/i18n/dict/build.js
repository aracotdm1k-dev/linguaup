// Tarjima qatorlari [uz, ru, en] dan lug'at yasaydi. 0 — "o'zgarishsiz" (masalan, inglizcha atamalar).
export const build = (rows, col) => Object.fromEntries(rows.map((r) => [r[0], r[col] === 0 ? r[0] : r[col]]))
