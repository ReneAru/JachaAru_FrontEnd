import { useState } from 'react'
import { Button, Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuItem, NavbarMenuToggle } from '@heroui/react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import { useAuth } from '../hooks/useAuth'

const PUBLIC_NAV = [
  { name: 'Inicio', path: '/' },
  { name: 'Estadísticas', path: '/estadisticas' },
  { name: 'Investigadores', path: '/investigadores' },
]

/** Barra superior de las páginas públicas (estadísticas, investigadores). */
export default function PublicHeader() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <Navbar maxWidth="xl" isBordered className="bg-white/80 backdrop-blur-md" isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
      <NavbarContent>
        <NavbarMenuToggle className="sm:hidden" aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} />
        <NavbarBrand>
          <Link to="/" aria-label="Jacha Aru Consultas, ir al inicio">
            <BrandLogo />
          </Link>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        {PUBLIC_NAV.map((item) => (
          <NavbarItem key={item.path}>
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
        {user ? (
          <NavbarItem>
            <Button color="primary" size="sm" onPress={() => navigate('/dashboard')}>
              Mi panel
            </Button>
          </NavbarItem>
        ) : (
          <>
            <NavbarItem className="hidden sm:flex">
              <Button color="primary" variant="bordered" size="sm" onPress={() => navigate('/login')}>
                Iniciar Sesión
              </Button>
            </NavbarItem>
            <NavbarItem>
              <Button color="primary" size="sm" onPress={() => navigate('/register')}>
                Registrarse
              </Button>
            </NavbarItem>
          </>
        )}
      </NavbarContent>

      <NavbarMenu>
        {PUBLIC_NAV.map((item) => (
          <NavbarMenuItem key={item.path}>
            <Link to={item.path} className="w-full block py-2 text-foreground" onClick={() => setIsMenuOpen(false)}>
              {item.name}
            </Link>
          </NavbarMenuItem>
        ))}
        {!user && (
          <NavbarMenuItem>
            <Link to="/login" className="w-full block py-2 text-primary" onClick={() => setIsMenuOpen(false)}>
              Iniciar Sesión
            </Link>
          </NavbarMenuItem>
        )}
      </NavbarMenu>
    </Navbar>
  )
}
