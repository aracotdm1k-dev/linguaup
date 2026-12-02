import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import I18nProvider from './i18n/I18nProvider'
import AuthProvider from './context/AuthProvider'
import './index.css'
import { registerServiceWorker } from './pwa'

registerServiceWorker()

// Tartib: til → akkaunt → marshrutlar → ilova
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  </StrictMode>,
)
