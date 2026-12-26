import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/**
 * Saiu versão nova com a página aberta: os arquivos antigos somem do servidor e
 * a próxima tela não carrega. Recarrega sozinho, no máximo uma vez por meio
 * minuto (rede ruim não pode virar pisca-pisca).
 */
window.addEventListener('vite:preloadError', (event) => {
  try {
    const last = Number(window.sessionStorage.getItem('sg_reload_at') ?? 0)
    if (Date.now() - last < 30_000) return
    window.sessionStorage.setItem('sg_reload_at', String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
