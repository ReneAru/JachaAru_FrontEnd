import { useEffect, useState } from 'react'
import { Button, Card, CardBody, CardFooter, CardHeader, Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenuToggle, NavbarMenu, NavbarMenuItem, Link, Skeleton } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { getResumen } from '../services/catalogo'
import type { CatalogoResumen } from '../types/api'
import { formatNumero } from '../lib/consultas'
import { BookOpen, ChartColumnBig, ChartLine, Database, Landmark, Microscope, ShieldCheck, SlidersHorizontal, Users, Zap } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [resumen, setResumen] = useState<CatalogoResumen | null>(null)
  const [resumenError, setResumenError] = useState(false)

  useEffect(() => {
    let activo = true
    getResumen()
      .then((r) => activo && setResumen(r))
      .catch(() => activo && setResumenError(true))
    return () => {
      activo = false
    }
  }, [])

  const stats = resumen
    ? [
        { value: formatNumero(resumen.indicadores), label: 'Indicadores' },
        { value: formatNumero(resumen.valores), label: 'Valores publicados' },
        { value: formatNumero(resumen.categorias), label: 'Áreas temáticas' },
        { value: formatNumero(resumen.fuentes), label: 'Fuentes oficiales' },
        { value: formatNumero(resumen.investigadores), label: 'Investigadores' },
        { value: `${resumen.desde}–${resumen.hasta}`, label: 'Cobertura' },
      ]
    : []

  const menuItems = [
    { name: 'Inicio', href: '#home' },
    { name: 'Servicios', href: '#features' },
    { name: 'Estadísticas', href: '/estadisticas' },
    { name: 'Investigadores', href: '/investigadores' },
    { name: 'Sobre ARU', href: '#about' },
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
      <Navbar maxWidth="xl" isBordered className="bg-white/80 backdrop-blur-md" isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
        <NavbarContent>
          <NavbarMenuToggle className="md:hidden" aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} />
          <NavbarBrand>
            <BrandLogo />
          </NavbarBrand>
        </NavbarContent>

        <NavbarContent className="hidden md:flex gap-6 lg:gap-8" justify="center">
          <NavbarItem>
            <Link color="foreground" href="#home">Inicio</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="#features">Servicios</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="/estadisticas">Estadísticas</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="/investigadores">Investigadores</Link>
          </NavbarItem>
          <NavbarItem>
            <Link color="foreground" href="#about">Sobre ARU</Link>
          </NavbarItem>
        </NavbarContent>

        <NavbarContent justify="end" className="gap-2">
          {user ? (
            <NavbarItem>
              <Button color="primary" onPress={() => navigate('/dashboard')}>
                Mi panel
              </Button>
            </NavbarItem>
          ) : (
            <>
              <NavbarItem className="hidden sm:flex">
                <Button color="primary" variant="bordered" onPress={() => navigate('/login')}>
                  Iniciar Sesión
                </Button>
              </NavbarItem>
              <NavbarItem>
                <Button color="primary" onPress={() => navigate('/register')}>
                  <span className="hidden sm:inline">Registrarse</span>
                  <span className="sm:hidden">Registrar</span>
                </Button>
              </NavbarItem>
            </>
          )}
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
      <section id="home" className="bg-gradient-to-br from-primary-600 to-primary-800 text-white pt-12 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-8 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.h1
                className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Jacha Aru Consultas
              </motion.h1>
              <motion.p
                className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 text-white/95"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                Plataforma de gestión de consultas de investigación para Fundación ARU.
                Accede a datos estadísticos de Bolivia con el respaldo de investigadores expertos.
              </motion.p>
              <motion.div
                className="flex flex-col sm:flex-row gap-3 sm:gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <Button size="lg" className="bg-white text-primary-600 font-semibold w-full sm:w-auto" onPress={() => navigate(user ? '/dashboard' : '/register')}>
                  Comenzar Ahora
                </Button>
                <Button size="lg" variant="bordered" className="border-white text-white w-full sm:w-auto" onPress={() => navigate('/estadisticas')}>
                  Explorar estadísticas
                </Button>
              </motion.div>
            </motion.div>
            <motion.div
              className="hidden md:flex justify-center items-center opacity-20"
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              animate={{ opacity: 0.2, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <ChartColumnBig className="h-56 w-56" strokeWidth={1} aria-hidden="true" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Cifras del catálogo (GET /catalogo/resumen) */}
      <section aria-label="Cifras del catálogo" className="px-4 sm:px-8 -mt-8 sm:-mt-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          <Card className="shadow-lg">
            <CardBody className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-4 sm:p-6">
              {resumenError ? (
                <p className="col-span-full text-center text-sm text-gray-600">
                  No se pudieron cargar las cifras del catálogo en este momento.
                </p>
              ) : resumen ? (
                stats.map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-primary">{s.value}</div>
                    <div className="text-xs sm:text-sm text-gray-600">{s.label}</div>
                  </div>
                ))
              ) : (
                Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <Skeleton className="h-8 w-16 rounded-lg" />
                    <Skeleton className="h-3 w-20 rounded-lg" />
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </section>

      {/* Consultation Types */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto scroll-mt-16">
        <motion.h2
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Tres Formas de Acceder a Datos de Investigación
        </motion.h2>
        <motion.p
          className="text-center text-gray-600 mb-8 sm:mb-12 max-w-2xl mx-auto px-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Elige el tipo de consulta que mejor se adapte a tus necesidades de investigación
        </motion.p>

        <motion.div
          className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8"
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          <motion.div variants={fadeInUp}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
              <Card className="p-2">
                <CardHeader className="flex-col items-center pb-0">
                  <motion.div
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", delay: 0.2 }}
                  >
                    <Zap className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                  </motion.div>
                  <h3 className="text-2xl font-bold">Consulta Rápida</h3>
                </CardHeader>
                <CardBody className="text-center">
                  <p className="text-gray-600 mb-4">
                    Elige un indicador, desagregación y año del catálogo y obtén el dato oficial al instante.
                  </p>
                  <ul className="text-left text-gray-600 space-y-2">
                    <li>• Datos del catálogo oficial</li>
                    <li>• Respuesta inmediata</li>
                    <li>• Con fuente y ficha metodológica</li>
                  </ul>
                </CardBody>
                <CardFooter>
                  <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new?tipo=rapidas')}>
                    Crear Consulta Rápida
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
              <Card className="p-2">
                <CardHeader className="flex-col items-center pb-0">
                  <motion.div
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", delay: 0.3 }}
                  >
                    <SlidersHorizontal className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                  </motion.div>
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
                  <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new?tipo=filtros')}>
                    Crear Consulta Filtrada
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ type: "spring", stiffness: 300 }}>
              <Card className="p-2">
                <CardHeader className="flex-col items-center pb-0">
                  <motion.div
                    className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", delay: 0.4 }}
                  >
                    <Microscope className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                  </motion.div>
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
                  <Button color="primary" className="w-full" onPress={() => navigate('/consultations/new?tipo=complejas')}>
                    Crear Consulta Compleja
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-12 sm:py-16 px-4 sm:px-8 bg-gray-100 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            ¿Por Qué Elegir Jacha Aru Consultas?
          </motion.h2>
          <motion.div
            className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              { icon: Users, title: 'Investigadores Expertos', desc: 'Equipo especializado en investigación económica y social de Bolivia' },
              { icon: Zap, title: 'Respuesta Rápida', desc: 'Tiempos de respuesta optimizados según el tipo de consulta' },
              { icon: Database, title: 'Datos de Calidad', desc: 'Información verificada y actualizada de fuentes confiables' },
              { icon: ChartLine, title: 'Series Históricas', desc: 'Explora la evolución de cada indicador con gráficos y tablas por año' },
              { icon: ShieldCheck, title: 'Plataforma Segura', desc: 'Acceso con cuenta personal y protección de los datos de cada usuario' },
              { icon: BookOpen, title: 'Documentación Completa', desc: 'Metodología y fuentes claramente documentadas' },
            ].map((feature, idx) => (
              <motion.div key={idx} variants={fadeInUp}>
                <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="text-center p-4 h-full">
                    <CardBody>
                      <motion.div
                        className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary"
                        initial={{ scale: 0, rotate: -180 }}
                        whileInView={{ scale: 1, rotate: 0 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", delay: idx * 0.1 }}
                      >
                        <feature.icon className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                      </motion.div>
                      <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                      <p className="text-gray-600">{feature.desc}</p>
                    </CardBody>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto scroll-mt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Card className="bg-gradient-to-br from-primary-50 to-secondary-50">
            <CardBody>
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-center p-4">
                <motion.div
                  className="flex justify-center text-primary opacity-30"
                  initial={{ opacity: 0, rotate: -20 }}
                  whileInView={{ opacity: 0.3, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <Landmark className="h-28 w-28 sm:h-40 sm:w-40" strokeWidth={1} aria-hidden="true" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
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
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button color="primary" onPress={() => navigate('/investigadores')}>
                      Conocer a nuestros investigadores
                    </Button>
                  </motion.div>
                </motion.div>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 bg-gray-900 text-white text-center">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            ¿Listo para Comenzar?
          </motion.h2>
          <motion.p
            className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 px-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Accede a los datos de investigación de Bolivia con el respaldo de expertos
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" color="primary" className="w-full sm:w-auto" onPress={() => navigate(user ? '/consultations/new' : '/register')}>
                {user ? 'Nueva Consulta' : 'Crear Cuenta'}
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" variant="bordered" className="border-white text-white w-full sm:w-auto" onPress={() => navigate('/estadisticas')}>
                Explorar estadísticas
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-100 py-6 sm:py-8 px-4 sm:px-8 text-center scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          <p className="font-bold text-lg sm:text-xl text-primary mb-2">Jacha Aru Consultas</p>
          <p className="text-sm sm:text-base text-gray-600 mb-4">© {new Date().getFullYear()} Fundación ARU. Todos los derechos reservados.</p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center text-gray-600 text-sm sm:text-base">
            <Link href="/estadisticas">Estadísticas</Link>
            <Link href="/investigadores">Investigadores</Link>
            <Link href="https://www.aru.org.bo" isExternal>Fundación ARU</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}