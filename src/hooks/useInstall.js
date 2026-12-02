import { useEffect, useState } from 'react'
import { canPromptInstall, promptInstall, subscribeInstall } from '../pwa'

// Ilova o'rnatilganmi (standalone rejimda ochilganmi)?
const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

// iPhone/iPad'da brauzer o'rnatish oynasini bermaydi — foydalanuvchiga qo'lda ko'rsatma kerak
const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent)

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => subscribeInstall(() => force((n) => n + 1)), [])
  return {
    installed: isStandalone(),
    canPrompt: canPromptInstall(),
    ios: isIOS(),
    install: promptInstall,
  }
}
