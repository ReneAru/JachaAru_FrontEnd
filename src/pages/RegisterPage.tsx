import { Button, Card, CardBody, Input, Checkbox, Link, Divider } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement registration logic
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl sm:text-2xl font-bold text-primary">Jacha Aru Consultas</h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-sm sm:text-base text-gray-600 hidden sm:inline">¿Ya tienes cuenta?</span>
            <Button color="primary" size="sm" className="sm:size-md" onPress={() => navigate('/login')}>
              Ingresar
            </Button>
          </div>
        </div>
      </div>

      {/* Register Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardBody className="gap-6 p-4 sm:p-8">
            <div className="text-center mb-4">
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">Crear Cuenta</h2>
              <p className="text-sm sm:text-base text-gray-600">Únete a Jacha Aru Consultas y accede a datos de investigación</p>
            </div>

            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <Input
                type="text"
                label="Nombres"
                placeholder="Juan"
                value={nombres}
                onValueChange={setNombres}
                required
                variant="bordered"
              />

              <Input
                type="text"
                label="Apellidos"
                placeholder="Pérez"
                value={apellidos}
                onValueChange={setApellidos}
                required
                variant="bordered"
              />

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

              <Input
                type="password"
                label="Confirmar Contraseña"
                placeholder="••••••••"
                value={confirmPassword}
                onValueChange={setConfirmPassword}
                required
                variant="bordered"
              />

              <Checkbox size="sm" required>
                Acepto los términos y condiciones
              </Checkbox>

              <Button type="submit" color="primary" size="lg" className="w-full">
                Crear Cuenta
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