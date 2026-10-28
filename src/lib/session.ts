import type { AuthUser } from '../types/api'

const TOKEN_KEY = 'jacha.token'
const USER_KEY = 'jacha.user'

// Copia en memoria por si localStorage no está disponible (modo privado, bloqueos).
let memToken: string | null = null
let memUser: AuthUser | null = null

export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? memToken
  } catch {
    return memToken
  }
}

export function readUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : memUser
  } catch {
    return memUser
  }
}

export function saveSession(token: string, user: AuthUser): void {
  memToken = token
  memUser = user
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // Sin almacenamiento: la sesión vive solo en memoria.
  }
}

export function saveUser(user: AuthUser): void {
  memUser = user
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // ignorado
  }
}

export function clearSession(): void {
  memToken = null
  memUser = null
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    // ignorado
  }
}
