import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Rol } from '../types/api'
import { useAuth } from '../hooks/useAuth'
import Loading from './Loading'
import ForbiddenPage from '../pages/ForbiddenPage'

interface ProtectedRouteProps {
  roles?: Rol[]
  children?: ReactNode
}

export default function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { user, initializing, loggedOutManually } = useAuth()
  const location = useLocation()

  if (initializing) return <Loading fullScreen label="Verificando sesión…" />
  // Tras cerrar sesión no se guarda la página actual: el siguiente usuario empieza en su panel.
  if (!user) return <Navigate to="/login" replace state={loggedOutManually ? null : { from: location }} />
  if (roles && !roles.includes(user.rol)) return <ForbiddenPage />
  return <>{children ?? <Outlet />}</>
}
