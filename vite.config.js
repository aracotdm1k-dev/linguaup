import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Lokal ishlab chiqishda /api/chat ham ishlashi uchun kichik plagin.
// Vercel'da bu kerak emas — u api/ papkasini o'zi server funksiyaga aylantiradi.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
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
        const { default: handler } = await server.ssrLoadModule('/api/chat.js')
        await handler(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // .env.local dagi AI kalitlarini server tomoniga o'tkazamiz (brauzerga emas!)
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'ANTHROPIC_API_KEY', 'AI_PROVIDER']) {
    if (env[key]) process.env[key] = env[key]
  }
  return { plugins: [react(), localApi()] }
})
