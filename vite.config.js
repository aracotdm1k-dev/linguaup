import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Lokal ishlab chiqishda /api/* funksiyalari ham ishlashi uchun kichik plagin.
// Vercel'da bu kerak emas — u api/ papkasini o'zi server funksiyaga aylantiradi.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const [path, search] = req.url.split('?')
        const name = path.replace(/^\//, '')
        if (!/^[a-z-]+$/.test(name)) return next()
        req.query = Object.fromEntries(new URLSearchParams(search || ''))
        let raw = ''
        for await (const chunk of req) raw += chunk
        try {
          req.body = raw ? JSON.parse(raw) : {}
        } catch {
          req.body = {}
        }
        // Vercel'dagi res.status().json() ni taqlid qilamiz
        res.status = (code) => {
          res.statusCode = code
          return res
        }
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }
        let mod
        try {
          mod = await server.ssrLoadModule(`/api/${name}.js`)
        } catch {
          return next()
        }
        await mod.default(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // .env.local dagi AI kalitlarini server tomoniga o'tkazamiz (brauzerga emas!)
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'TELEGRAM_BOT_TOKEN', 'TELEGRAM_WEBHOOK_SECRET', 'ALLOWED_USER_IDS', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER', 'MY_PHONE_NUMBER']) {
    if (env[key]) process.env[key] = env[key]
  }
  // asset-manifest.json: service worker shu ro'yxat bo'yicha barcha fayllarni oldindan saqlaydi
  return { plugins: [react(), localApi()], build: { manifest: 'asset-manifest.json' } }
})
