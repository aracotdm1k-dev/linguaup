// Serverga so'rov yuborish uchun umumiy yordamchi.
// Hech qachon xato tashlamaydi: { status, json } qaytaradi (status 0 — internet yo'q).
export async function api(path, { method = 'GET', body } = {}) {
  try {
    const res = await fetch(path, {
      method,
      credentials: 'same-origin', // sessiya cookie'si yuboriladi
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    const json = await res.json().catch(() => ({}))
    return { status: res.status, json }
  } catch {
    return { status: 0, json: { ok: false, error: 'NETWORK' } }
  }
}
