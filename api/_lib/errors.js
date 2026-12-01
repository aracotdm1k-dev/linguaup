// Foydalanuvchiga ko'rsatsa bo'ladigan xato (HTTP status + o'zbekcha matn)
export class AiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
