import { ReactNode } from 'react'
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Button, Link as HeroLink, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Badge } from '@heroui/react'
import { useNavigate, Link } from 'react-router-dom'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar isBordered className="bg-white">
        <NavbarBrand>
          <Link to="/dashboard" className="font-bold text-2xl text-primary">
            Jacha Aru Consultas
          </Link>
        </NavbarBrand>

        <NavbarContent className="hidden sm:flex gap-8" justify="center">
          <NavbarItem>
            <Link to="/dashboard" className="text-foreground hover:text-primary">
              Dashboard
            </Link>
          </NavbarItem>
          <NavbarItem>
            <Link to="/consultations" className="text-foreground hover:text-primary">
              Mis Consultas
            </Link>
          </NavbarItem>
          <NavbarItem>
            <Link to="/catalog" className="text-foreground hover:text-primary">
              Catálogo
            </Link>
          </NavbarItem>
        </NavbarContent>

        <NavbarContent justify="end">
          <NavbarItem>
            <Badge content="3" color="danger">
              <Button isIconOnly variant="light">
                🔔
              </Button>
            </Badge>
          </NavbarItem>
          <NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <Avatar
                  as="button"
                  className="transition-transform"
                  name="Juan Pérez"
                  size="sm"
                  color="primary"
                />
              </DropdownTrigger>
              <DropdownMenu aria-label="Profile Actions" variant="flat">
                <DropdownItem key="profile" className="h-14 gap-2">
                  <p className="font-semibold">Sesión iniciada como</p>
                  <p className="font-semibold">juan.perez@example.com</p>
                </DropdownItem>
                <DropdownItem key="settings" onPress={() => navigate('/profile')}>
                  Mi Perfil
                </DropdownItem>
                <DropdownItem key="consultations" onPress={() => navigate('/consultations')}>
                  Mis Consultas
                </DropdownItem>
                <DropdownItem key="help_and_feedback">
                  Ayuda & Feedback
                </DropdownItem>
                <DropdownItem key="logout" color="danger" onPress={() => navigate('/')}>
                  Cerrar Sesión
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        </NavbarContent>
      </Navbar>

      {/* Main Content with Sidebar */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 bg-white border-r min-h-[calc(100vh-64px)] p-4">
          <nav className="space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">🏠</span>
              <span>Inicio</span>
            </Link>
            <Link
              to="/consultations"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">📊</span>
              <span>Mis Consultas</span>
            </Link>
            <Link
              to="/consultations/new"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">➕</span>
              <span>Nueva Consulta</span>
            </Link>
            <Link
              to="/catalog"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">📖</span>
              <span>Catálogo de Datos</span>
            </Link>
            <Link
              to="/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">👤</span>
              <span>Mi Perfil</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 max-w-7xl">
          {children}
        </main>
      </div>
    </div>
  )
}