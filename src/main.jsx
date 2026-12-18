import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App'
import I18nProvider from './i18n/I18nProvider'
import AuthProvider from './context/AuthProvider'
import './index.css'
import { registerServiceWorker } from './pwa'

// Bitta fayl (file://) rejimida: hash marshrutlar, service worker yo'q
const SINGLE = import.meta.env.VITE_SINGLE === '1'
const Router = SINGLE ? HashRouter : BrowserRouter
if (!SINGLE) registerServiceWorker()

// Tartib: til → akkaunt → marshrutlar → ilova
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <AuthProvider>
        <Router>
          <App />
        </Router>
      </AuthProvider>
    </I18nProvider>
  </StrictMode>,
)
