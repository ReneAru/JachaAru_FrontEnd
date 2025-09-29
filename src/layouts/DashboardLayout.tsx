import { ReactNode, useState } from 'react'
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenuToggle, NavbarMenu, NavbarMenuItem, Button, Link as HeroLink, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Badge } from '@heroui/react'
import { useNavigate, Link } from 'react-router-dom'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const menuItems = [
    { name: 'Inicio', icon: '🏠', path: '/dashboard' },
    { name: 'Mis Consultas', icon: '📊', path: '/consultations' },
    { name: 'Nueva Consulta', icon: '➕', path: '/consultations/new' },
    { name: 'Catálogo de Datos', icon: '📖', path: '/catalog' },
    { name: 'Mi Perfil', icon: '👤', path: '/profile' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar isBordered className="bg-white" isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
        <NavbarContent>
          <NavbarMenuToggle className="md:hidden" />
          <NavbarBrand>
            <Link to="/dashboard" className="font-bold text-lg sm:text-xl md:text-2xl text-primary">
              <span className="hidden sm:inline">Jacha Aru Consultas</span>
              <span className="sm:hidden">Jacha Aru</span>
            </Link>
          </NavbarBrand>
        </NavbarContent>

        <NavbarContent className="hidden md:flex gap-8" justify="center">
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

        <NavbarContent justify="end" className="gap-2">
          <NavbarItem className="hidden sm:flex">
            <Badge content="3" color="danger">
              <Button isIconOnly variant="light" size="sm">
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

        <NavbarMenu>
          {menuItems.map((item, index) => (
            <NavbarMenuItem key={`${item.name}-${index}`}>
              <Link
                to={item.path}
                className="w-full flex items-center gap-3 py-2 text-foreground"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            </NavbarMenuItem>
          ))}
        </NavbarMenu>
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
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl">
          {children}
        </main>
      </div>
    </div>
  )
}