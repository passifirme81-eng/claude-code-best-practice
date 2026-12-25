import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/figtree/wght.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { GameProvider } from './state/GameContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider>
      <App />
    </GameProvider>
  </StrictMode>,
)

// Modo offline do app instalável (só existe no `build:app`).
if (import.meta.env.MODE === 'app' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    /* sem service worker o jogo funciona igual, só não abre offline */
  })
}
