// AI server xato kodlari → tanlangan tildagi matn (kodlar api/chat.js va api/_lib/*.js da)
export function aiErrorText(t, e) {
  const d = e.detail ? ` (${e.detail})` : ''
  switch (e.code) {
    case 'NETWORK':
      return t("Internet aloqasi yo'q yoki server javob bermadi.")
    case 'NOT_CONFIGURED':
      return t("AI hali sozlanmagan. Sayt egasi serverga GEMINI_API_KEY yoki ANTHROPIC_API_KEY qo'yishi kerak.")
    case 'RATE_LIMITED':
      return t("Juda ko'p so'rov yoki bepul limit tugadi. Birozdan keyin urinib ko'ring.") + d
    case 'REFUSED':
      return t("AI bu xabarga javob bera olmadi. Boshqacha so'rab ko'ring.")
    case 'EMPTY':
      return t("AI javob bermadi. Boshqacha so'rab ko'ring.")
    case 'KEY_INVALID':
      return t("Serverdagi AI kaliti noto'g'ri yoki ruxsat yo'q.") + d
    case 'MODEL_MISSING':
      return t("AI modeli topilmadi. Sayt egasi GEMINI_MODEL ni tekshirishi kerak.") + d
    case 'BUSY':
      return t("AI hozir band. Bir ozdan keyin qayta urinib ko'ring.") + d
    case 'UPSTREAM':
      return t("AI xizmatida xatolik. Birozdan keyin qayta urinib ko'ring.") + d
    case 'BAD_REQUEST':
      return t("So'rov noto'g'ri formatda.")
    case 'BAD_REPLY':
      return t("AI javobini o'qib bo'lmadi. Qayta urinib ko'ring.")
    case 'UNEXPECTED':
      return t('Kutilmagan xatolik.')
    default:
      return e.message
  }
}
