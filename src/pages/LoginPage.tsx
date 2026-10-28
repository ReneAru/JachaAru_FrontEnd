import { Alert, Button, Card, CardBody, Input, Link } from '@heroui/react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import type { FormEvent } from 'react'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { apiError } from '../api/client'
import { destinoDesde } from '../lib/redirect'
import { ArrowLeft } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const { login, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const destino = destinoDesde(location.state)

  if (user) return <Navigate to={destino} replace />

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login({ mail: email.trim(), pass: password })
      navigate(destino, { replace: true })
    } catch (err) {
      setError(apiError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" aria-label="Jacha Aru Consultas, ir al inicio">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-sm sm:text-base text-gray-600 hidden sm:inline">¿No tienes cuenta?</span>
            <Button color="primary" size="sm" onPress={() => navigate('/register', { state: location.state })}>
              Registrarse
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardBody className="gap-6 p-4 sm:p-8">
            <div className="text-center mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">Bienvenido de Vuelta</h1>
              <p className="text-sm sm:text-base text-gray-600">Inicia sesión para acceder a tu cuenta</p>
            </div>

            {params.get('expirado') === '1' && (
              <Alert color="warning" variant="flat" title="Tu sesión expiró. Vuelve a iniciar sesión." />
            )}
            {error && <Alert color="danger" variant="flat" title={error} />}

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <Input
                type="email"
                label="Correo Electrónico"
                placeholder="nombre@institucion.bo"
                autoComplete="email"
                value={email}
                onValueChange={setEmail}
                isRequired
                variant="bordered"
              />

              <Input
                type="password"
                label="Contraseña"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onValueChange={setPassword}
                isRequired
                variant="bordered"
              />

              <Button type="submit" color="primary" size="lg" className="w-full" isLoading={loading}>
                Iniciar Sesión
              </Button>
            </form>

            <div className="text-center">
              <Link href="/" className="text-gray-600" size="sm">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al inicio
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
