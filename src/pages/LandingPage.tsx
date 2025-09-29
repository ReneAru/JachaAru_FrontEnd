import { useState } from 'react'
import { Button, Card, CardBody, CardFooter, CardHeader, Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenuToggle, NavbarMenu, NavbarMenuItem, Link } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function LandingPage() {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const menuItems = [
    { name: 'Inicio', href: '#home' },
    { name: 'Servicios', href: '#features' },
    { name: 'Sobre ARU', href: '#about' },
    { name: 'Contacto', href: '#contact' },
  ]

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  }

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Navbar isBordered className="bg-white/80 backdrop-blur-md" isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
        <NavbarContent>
          <NavbarMenuToggle className="sm:hidden" />
          <NavbarBrand>
            <p className="font-bold text-xl sm:text-2xl text-primary">Jacha Aru Consultas</p>
          </NavbarBrand>
        </NavbarContent>

        <NavbarContent className="hidden sm:flex gap-8" justify="center">
          <NavbarItem>
            <Link color="foreground" href="#home">Inicio</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="#features">Servicios</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="#about">Sobre ARU</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="#contact">Contacto</Link>
          </NavbarItem>
        </NavbarContent>

        <NavbarContent justify="end" className="gap-2">
          <NavbarItem className="hidden sm:flex">
            <Button color="primary" variant="bordered" onPress={() => navigate('/login')}>
              Iniciar Sesión
            </Button>
          </NavbarItem>
          <NavbarItem>
            <Button color="primary" size="sm" className="sm:size-md" onPress={() => navigate('/register')}>
              <span className="hidden sm:inline">Registrarse</span>
              <span className="sm:hidden">Registrar</span>
            </Button>
          </NavbarItem>
        </NavbarContent>

        <NavbarMenu>
          {menuItems.map((item, index) => (
            <NavbarMenuItem key={`${item.name}-${index}`}>
              <Link
                href={item.href}
                className="w-full text-foreground"
                size="lg"
                onPress={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            </NavbarMenuItem>
          ))}
          <NavbarMenuItem>
            <Button
              color="primary"
              variant="bordered"
              className="w-full"
              onPress={() => {
                setIsMenuOpen(false)
                navigate('/login')
              }}
            >
              Iniciar Sesión
            </Button>
          </NavbarMenuItem>
          <NavbarMenuItem>
            <Button
              color="primary"
              className="w-full"
              onPress={() => {
                setIsMenuOpen(false)
                navigate('/register')
              }}
            >
              Registrarse
            </Button>
          </NavbarMenuItem>
        </NavbarMenu>
      </Navbar>

      {/* Hero Section */}
      <section id="home" className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-12 sm:py-20 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Jacha Aru Consultas</h1>
              <p className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 text-white/95">
                Plataforma de gestión de consultas de investigación para Fundación ARU.
                Accede a datos estadísticos de Bolivia con el respaldo de investigadores expertos.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <Button size="lg" className="bg-white text-primary-600 font-semibold w-full sm:w-auto" onPress={() => navigate('/register')}>
                  Comenzar Ahora
                </Button>
                <Button size="lg" variant="bordered" className="border-white text-white w-full sm:w-auto">
                  Conocer Más
                </Button>
              </div>
            </div>
            <div className="hidden md:flex justify-center items-center text-9xl opacity-20">
              📊
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Types */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4">Tres Formas de Acceder a Datos de Investigación</h2>
        <p className="text-center text-gray-600 mb-8 sm:mb-12 max-w-2xl mx-auto px-4">
          Elige el tipo de consulta que mejor se adapte a tus necesidades de investigación
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          <Card className="p-2">
            <CardHeader className="flex-col items-center pb-0">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-2xl font-bold">Consulta Rápida</h3>
            </CardHeader>
            <CardBody className="text-center">
              <p className="text-gray-600 mb-4">
                Solicitudes simples de datos usando filtros predefinidos. Respuesta rápida para reportes estándar.
              </p>
              <ul className="text-left text-gray-600 space-y-2">
                <li>• Filtros predefinidos</li>
                <li>• Tiempo de respuesta: 1-2 días</li>
                <li>• Ideal para reportes estándar</li>
              </ul>
            </CardBody>
            <CardFooter>
              <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new')}>
                Crear Consulta Rápida
              </Button>
            </CardFooter>
          </Card>

          <Card className="p-2">
            <CardHeader className="flex-col items-center pb-0">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold">Consulta Filtrada</h3>
            </CardHeader>
            <CardBody className="text-center">
              <p className="text-gray-600 mb-4">
                Solicitudes con criterios de filtrado personalizados. Asignada a investigadores especializados.
              </p>
              <ul className="text-left text-gray-600 space-y-2">
                <li>• Filtros personalizados</li>
                <li>• Tiempo de respuesta: 3-5 días</li>
                <li>• Asignación de investigador</li>
              </ul>
            </CardBody>
            <CardFooter>
              <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new')}>
                Crear Consulta Filtrada
              </Button>
            </CardFooter>
          </Card>

          <Card className="p-2">
            <CardHeader className="flex-col items-center pb-0">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-2xl font-bold">Consulta Compleja</h3>
            </CardHeader>
            <CardBody className="text-center">
              <p className="text-gray-600 mb-4">
                Análisis personalizado e investigación a medida. Incluye metodología detallada y documentación.
              </p>
              <ul className="text-left text-gray-600 space-y-2">
                <li>• Análisis personalizado</li>
                <li>• Tiempo de respuesta: 7-14 días</li>
                <li>• Ficha metodológica incluida</li>
              </ul>
            </CardBody>
            <CardFooter>
              <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new')}>
                Crear Consulta Compleja
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-12 sm:py-16 px-4 sm:px-8 bg-gray-100">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-12">¿Por Qué Elegir Jacha Aru Consultas?</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { icon: '👨‍🔬', title: 'Investigadores Expertos', desc: 'Equipo especializado en investigación económica y social de Bolivia' },
              { icon: '⚡', title: 'Respuesta Rápida', desc: 'Tiempos de respuesta optimizados según el tipo de consulta' },
              { icon: '📊', title: 'Datos de Calidad', desc: 'Información verificada y actualizada de fuentes confiables' },
              { icon: '📁', title: 'Múltiples Formatos', desc: 'Exporta resultados en CSV, Excel, PDF según tus necesidades' },
              { icon: '🔒', title: 'Plataforma Segura', desc: 'Autenticación JWT y protección de datos personales' },
              { icon: '📖', title: 'Documentación Completa', desc: 'Metodología y fuentes claramente documentadas' },
            ].map((feature, idx) => (
              <Card key={idx} className="text-center p-4">
                <CardBody>
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                  <p className="text-gray-600">{feature.desc}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <Card className="bg-gradient-to-br from-primary-50 to-secondary-50">
          <CardBody>
            <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-center p-4">
              <div className="text-6xl sm:text-9xl opacity-30 text-center">🏛️</div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">Sobre Fundación ARU</h2>
                <p className="text-gray-700 mb-4">
                  Fundación ARU es una institución boliviana dedicada a la investigación económica y social.
                  Jacha Aru Consultas (que significa "Gran Voz" en aymara) es nuestra plataforma de gestión
                  de datos de investigación que permite a investigadores solicitar, gestionar y recibir consultas estadísticas.
                </p>
                <p className="text-gray-700 mb-6">
                  Con más de una década de experiencia, proporcionamos datos confiables y análisis rigurosos
                  para apoyar la toma de decisiones basada en evidencia.
                </p>
                <Button color="primary">Conocer Más</Button>
              </div>
            </div>
          </CardBody>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 bg-gray-900 text-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">¿Listo para Comenzar?</h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 px-4">
            Accede a los datos de investigación de Bolivia con el respaldo de expertos
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <Button size="lg" color="primary" className="w-full sm:w-auto" onPress={() => navigate('/register')}>
              Crear Cuenta
            </Button>
            <Button size="lg" variant="bordered" className="border-white text-white w-full sm:w-auto" onPress={() => navigate('/catalog')}>
              Explorar Catálogo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-100 py-6 sm:py-8 px-4 sm:px-8 text-center">
        <div className="max-w-7xl mx-auto">
          <p className="font-bold text-lg sm:text-xl text-primary mb-2">Jacha Aru Consultas</p>
          <p className="text-sm sm:text-base text-gray-600 mb-4">© 2025 Fundación ARU. Todos los derechos reservados.</p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center text-gray-600 text-sm sm:text-base">
            <Link href="#">Términos de Servicio</Link>
            <Link href="#">Política de Privacidad</Link>
            <Link href="#">Contacto</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}