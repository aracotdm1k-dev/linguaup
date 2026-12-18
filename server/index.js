// Express dars serveri (videodagi 6-dars): Postman'dan JSON yuboriladi.
//   POST /users     — butun foydalanuvchi obyektini qabul qiladi
//   POST /id        — "ID: 1"
//   POST /name      — "Name: Timur"
//   POST /email     — "Email: timur@gmail.com"
//   POST /password  — "Password qabul qilindi!"
// Ishga tushirish: npm run server  (http://localhost:3000)
import express from 'express'

const app = express()
app.use(express.json())

app.post('/', (req, res) => {
  res.send('Server ishlayapti')
})

app.post('/users', (req, res) => {
  const { id, name, email, password } = req.body ?? {}
  console.log('Yangi foydalanuvchi:', { id, name, email })
  res.send(`Name: ${name}`)
})

app.post('/id', (req, res) => {
  res.send(`ID: ${req.body?.id}`)
})

app.post('/name', (req, res) => {
  res.send(`Name: ${req.body?.name}`)
})

app.post('/email', (req, res) => {
  res.send(`Email: ${req.body?.email}`)
})

app.post('/password', (req, res) => {
  // Parolni hech qachon qaytarmaymiz — faqat qabul qilinganini aytamiz.
  res.send('Password qabul qilindi!')
})

app.listen(3000, () => {
  console.log('Server ishlayapti: http://localhost:3000')
})
