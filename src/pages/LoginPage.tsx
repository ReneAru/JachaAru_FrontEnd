import { Button, Card, CardBody, Input, Checkbox, Link, Divider } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement login logic
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl sm:text-2xl font-bold text-primary">Jacha Aru Consultas</h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-sm sm:text-base text-gray-600 hidden sm:inline">¿No tienes cuenta?</span>
            <Button color="primary" size="sm" className="sm:size-md" onPress={() => navigate('/register')}>
              Registrarse
            </Button>
          </div>
        </div>
      </div>

      {/* Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardBody className="gap-6 p-4 sm:p-8">
            <div className="text-center mb-4">
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">Bienvenido de Vuelta</h2>
              <p className="text-sm sm:text-base text-gray-600">Inicia sesión para acceder a tu cuenta</p>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <Input
                type="email"
                label="Correo Electrónico"
                placeholder="tu@email.com"
                value={email}
                onValueChange={setEmail}
                required
                variant="bordered"
              />

              <Input
                type="password"
                label="Contraseña"
                placeholder="••••••••"
                value={password}
                onValueChange={setPassword}
                required
                variant="bordered"
              />

              <div className="flex justify-between items-center">
                <Checkbox size="sm">Recordarme</Checkbox>
                <Link href="#" size="sm" className="text-primary">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              <Button type="submit" color="primary" size="lg" className="w-full">
                Iniciar Sesión
              </Button>
            </form>

            <Divider />

            <Button
              variant="bordered"
              className="w-full"
              startContent={<span className="text-xl">🔐</span>}
            >
              Continuar con Google
            </Button>

            <div className="text-center">
              <Link href="/" className="text-gray-600" size="sm">
                ← Volver al inicio
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}