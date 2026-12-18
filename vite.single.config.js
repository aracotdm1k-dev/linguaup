// Butun ilovani BITTA index.html faylga yig'adi: npm run build:single → dist-single/index.html
// Faylni ikki marta bosib ochsa bo'ladi (server kerak emas). /api (akkaunt, sinxronlash, AI) ishlamaydi.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  define: { 'import.meta.env.VITE_SINGLE': JSON.stringify('1') },
  build: { outDir: 'dist-single', emptyOutDir: true, copyPublicDir: false },
})
