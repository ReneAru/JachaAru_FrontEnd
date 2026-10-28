import axios, { isAxiosError } from 'axios'
import type { ApiErrorBody } from '../types/api'
import { clearSession, readToken } from '../lib/session'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Endpoints que responden 401 por un dato incorrecto del formulario y no por
// un token vencido (p. ej. contraseña actual equivocada): no cierran la sesión.
const SIN_REDIRECCION_401 = ['/auth/login', '/auth/register', '/usuarios/me/password']

api.interceptors.request.use((config) => {
  const token = readToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      const sentToken = Boolean(error.config?.headers?.Authorization)
      const url = error.config?.url ?? ''
      const excluded = SIN_REDIRECCION_401.some((p) => url.startsWith(p))
      if (sentToken && !excluded) {
        clearSession()
        if (!window.location.pathname.startsWith('/login')) {
          window.location.assign('/login?expirado=1')
        }
      }
    }
    return Promise.reject(error)
  },
)

const FALLBACK_POR_ESTADO: Record<number, string> = {
  400: 'La solicitud no es válida. Revisa los datos ingresados.',
  401: 'No autorizado. Verifica tus credenciales.',
  403: 'No tienes permiso para realizar esta acción.',
  404: 'El recurso solicitado no existe.',
  409: 'El recurso ya existe o está en conflicto.',
  429: 'Demasiadas solicitudes. Intenta nuevamente en un momento.',
}

/** Extrae un mensaje legible (en español) de un error de la API. */
export function apiError(e: unknown): string {
  if (isAxiosError<ApiErrorBody>(e)) {
    if (!e.response) {
      return 'No se pudo conectar con el servidor. Revisa tu conexión e intenta nuevamente.'
    }
    const msg = e.response.data?.message
    if (Array.isArray(msg) && msg.length > 0) return msg.join('. ')
    if (typeof msg === 'string' && msg.trim()) return msg
    return FALLBACK_POR_ESTADO[e.response.status] ?? 'Ocurrió un error en el servidor. Intenta nuevamente.'
  }
  if (e instanceof Error && e.message) return e.message
  return 'Ocurrió un error inesperado.'
}
