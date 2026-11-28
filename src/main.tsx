import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Providers from './components/Providers'
import { AuthProvider } from './context/AuthContext'

// Tras un nuevo despliegue, una pestaña abierta con la versión anterior pide
// fragmentos que ya no existen: se recarga una vez para obtener la versión actual.
window.addEventListener('vite:preloadError', (event) => {
  const clave = 'recarga-version'
  const ultima = Number(sessionStorage.getItem(clave) ?? 0)
  if (Date.now() - ultima < 10_000) return
  sessionStorage.setItem(clave, String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Providers>
        <AuthProvider>
          <App />
        </AuthProvider>
      </Providers>
    </BrowserRouter>
  </StrictMode>,
)
