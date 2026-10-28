import { createContext } from 'react'
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/api'

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  /** true mientras se valida el token guardado al cargar la app. */
  initializing: boolean
  /** true tras un cierre de sesión voluntario (no se recuerda la página de origen). */
  loggedOutManually: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => void
  refreshUser: () => Promise<AuthUser | null>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
