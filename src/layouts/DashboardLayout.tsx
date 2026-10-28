import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
} from '@heroui/react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import type { Rol } from '../types/api'
import { iniciales, ROL_LABEL } from '../lib/consultas'
import { ChartLine, CirclePlus, ClipboardList, House, Inbox, LogOut, Settings, UserRound, Users, type LucideIcon } from 'lucide-react'

interface NavItem {
  name: string
  icon: LucideIcon
  path: string
  /** Si se define, solo estos roles ven el elemento. */
  roles?: Rol[]
  /** Se muestra también en la barra superior (pantallas medianas). */
  top?: boolean
}

// Única definición de la navegación: la usan la barra lateral, el menú móvil y la barra superior.
const NAV: NavItem[] = [
  { name: 'Inicio', icon: House, path: '/dashboard', top: true },
  { name: 'Mis Consultas', icon: ClipboardList, path: '/consultations', roles: ['usuario'], top: true },
  { name: 'Consultas', icon: ClipboardList, path: '/consultations', roles: ['admin'], top: true },
  { name: 'Consultas Asignadas', icon: Inbox, path: '/consultations', roles: ['investigador'], top: true },
  { name: 'Nueva Consulta', icon: CirclePlus, path: '/consultations/new' },
  { name: 'Estadísticas', icon: ChartLine, path: '/estadisticas', top: true },
  { name: 'Investigadores', icon: Users, path: '/investigadores' },
  { name: 'Administración', icon: Settings, path: '/admin', roles: ['admin'], top: true },
  { name: 'Mi Perfil', icon: UserRound, path: '/profile' },
]

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const items = NAV.filter((item) => !item.roles || (user && item.roles.includes(user.rol)))
  const nombre = user ? `${user.nombres} ${user.apellidos}` : ''

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-primary-50 text-primary font-semibold' : 'hover:bg-gray-100'
    }`

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar maxWidth="full" isBordered className="bg-white" isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
        <NavbarContent>
          <NavbarMenuToggle className="lg:hidden" aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} />
          <NavbarBrand>
            <Link to="/dashboard" aria-label="Jacha Aru Consultas, ir al inicio">
              <BrandLogo />
            </Link>
          </NavbarBrand>
        </NavbarContent>

        <NavbarContent className="hidden md:flex lg:hidden gap-6" justify="center">
          {items
            .filter((item) => item.top)
            .map((item) => (
              <NavbarItem key={`${item.path}-${item.name}`}>
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }) => (isActive ? 'text-primary font-semibold' : 'text-foreground hover:text-primary')}
                >
                  {item.name}
                </NavLink>
              </NavbarItem>
            ))}
        </NavbarContent>

        <NavbarContent justify="end" className="gap-2">
          <NavbarItem className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-semibold">{nombre}</span>
            {user && <span className="text-xs text-gray-500">{ROL_LABEL[user.rol]}</span>}
          </NavbarItem>
          <NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <Avatar
                  as="button"
                  className="transition-transform"
                  name={iniciales(user?.nombres, user?.apellidos)}
                  getInitials={(n) => n}
                  size="sm"
                  color="primary"
                  aria-label={`Menú de ${nombre || 'usuario'}`}
                />
              </DropdownTrigger>
              <DropdownMenu aria-label="Acciones de la cuenta" variant="flat">
                <DropdownItem key="session" className="h-14 gap-2" isReadOnly textValue="Sesión iniciada">
                  <p className="font-semibold">Sesión iniciada como</p>
                  <p className="text-sm text-gray-600">{user?.mail}</p>
                </DropdownItem>
                <DropdownItem key="profile" onPress={() => navigate('/profile')}>
                  Mi Perfil
                </DropdownItem>
                <DropdownItem key="consultations" onPress={() => navigate('/consultations')}>
                  {user?.rol === 'investigador' ? 'Consultas Asignadas' : user?.rol === 'admin' ? 'Consultas' : 'Mis Consultas'}
                </DropdownItem>
                <DropdownItem key="logout" color="danger" className="text-danger" onPress={handleLogout}>
                  Cerrar Sesión
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        </NavbarContent>

        <NavbarMenu>
          {items.map((item) => (
            <NavbarMenuItem key={`${item.path}-${item.name}`}>
              <Link
                to={item.path}
                className="w-full flex items-center gap-3 py-2 text-foreground"
                onClick={() => setIsMenuOpen(false)}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{item.name}</span>
              </Link>
            </NavbarMenuItem>
          ))}
          <NavbarMenuItem>
            <button type="button" className="w-full flex items-center gap-3 py-2 text-danger" onClick={handleLogout}>
              <LogOut className="h-5 w-5" aria-hidden="true" />
              <span>Cerrar Sesión</span>
            </button>
          </NavbarMenuItem>
        </NavbarMenu>
      </Navbar>

      <div className="flex">
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r min-h-[calc(100vh-64px)] p-4">
          <nav className="space-y-2" aria-label="Navegación principal">
            {items.map((item) => (
              <NavLink key={`${item.path}-${item.name}`} to={item.path} end className={linkClass}>
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 max-w-7xl">{children}</main>
      </div>
    </div>
  )
}
