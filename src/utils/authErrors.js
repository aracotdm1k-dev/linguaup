// Server xato kodlari → tanlangan tildagi matn. Kodlarning ma'nosi api/auth.js va api/sync.js da.
export function authErrorText(t, code) {
  switch (code) {
    case 'BAD_USERNAME':
      return t("Username 3–20 ta belgi bo'lsin: faqat kichik lotin harflari, raqamlar va _")
    case 'BAD_PASSWORD':
      return t("Parol kamida 8 ta belgidan iborat bo'lishi kerak")
    case 'USERNAME_TAKEN':
      return t("Bu username band. Boshqasini tanlang")
    case 'BAD_CREDENTIALS':
      return t("Username yoki parol noto'g'ri")
    case 'RATE_LIMITED':
      return t("Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring")
    case 'NO_DATABASE':
      return t("Server bazasi hali ulanmagan. Sayt hozircha faqat shu brauzerda ishlaydi")
    case 'NETWORK':
      return t("Internet aloqasi yo'q")
    case 'UNAUTHORIZED':
      return t('Sessiya tugagan. Qayta kiring')
    default:
      return t("Server xatosi. Birozdan keyin qayta urinib ko'ring")
  }
}
