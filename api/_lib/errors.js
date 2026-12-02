// Foydalanuvchiga ko'rsatsa bo'ladigan xato.
//   message — o'zbekcha matn (Telegram bot shuni ko'rsatadi)
//   code    — veb-sayt shu kod bo'yicha xatoni tanlangan tilda ko'rsatadi
//   detail  — texnik tafsilot (masalan, HTTP kod), faqat tushuntirish uchun
export class AiError extends Error {
  constructor(status, message, code = 'UNEXPECTED', detail) {
    super(message)
    this.status = status
    this.code = code
    this.detail = detail
  }
}
