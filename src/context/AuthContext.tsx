import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/api'
import * as authService from '../services/auth'
import { getMe } from '../services/usuarios'
import { clearSession, readToken, readUser, saveSession, saveUser } from '../lib/session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readToken())
  const [user, setUser] = useState<AuthUser | null>(() => (readToken() ? readUser() : null))
  const [initializing, setInitializing] = useState<boolean>(() => Boolean(readToken()))
  const [loggedOutManually, setLoggedOutManually] = useState(false)

  const logout = useCallback(() => {
    clearSession()
    setLoggedOutManually(true)
    setToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!readToken()) return null
    const me = await getMe()
    // Versiones antiguas de la API no devolvían investigadorId: se conserva el del login.
    const previo = readUser()
    const actualizado: AuthUser = {
      id: me.id,
      nombres: me.nombres,
      apellidos: me.apellidos,
      mail: me.mail,
      rol: me.rol,
      investigadorId:
        me.investigadorId !== undefined ? me.investigadorId : previo?.id === me.id ? previo.investigadorId : null,
    }
    saveUser(actualizado)
    setUser(actualizado)
    return actualizado
  }, [])

  // Al cargar: si hay un token guardado, se valida contra la API.
  useEffect(() => {
    if (!readToken()) return
    let activo = true
    refreshUser()
      .catch(() => {
        // Un 401 ya limpia la sesión en el interceptor; ante otros errores
        // (API caída) se conserva la sesión guardada.
        if (activo && !readToken()) {
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (activo) setInitializing(false)
      })
    return () => {
      activo = false
    }
  }, [refreshUser])

  const aplicarSesion = useCallback((access_token: string, u: AuthUser) => {
    saveSession(access_token, u)
    setToken(access_token)
    setUser(u)
    setInitializing(false)
    setLoggedOutManually(false)
    return u
  }, [])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await authService.login(payload)
      return aplicarSesion(res.access_token, res.user)
    },
    [aplicarSesion],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const res = await authService.register(payload)
      return aplicarSesion(res.access_token, res.user)
    },
    [aplicarSesion],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, initializing, loggedOutManually, login, register, logout, refreshUser }),
    [user, token, initializing, loggedOutManually, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
