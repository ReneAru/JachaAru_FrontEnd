import { Alert, Button, Card, CardBody, Checkbox, Input, Link } from '@heroui/react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import type { FormEvent } from 'react'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { apiError } from '../api/client'
import { destinoDesde } from '../lib/redirect'
import { ArrowLeft } from 'lucide-react'

const MIN_PASS = 8

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register, user } = useAuth()
  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [terminos, setTerminos] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const destino = destinoDesde(location.state)
  if (user) return <Navigate to={destino} replace />

  const passCorta = password.length > 0 && password.length < MIN_PASS
  const noCoincide = confirmPassword.length > 0 && confirmPassword !== password
  const terminosError = submitted && !terminos

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setError(null)
    if (password.length < MIN_PASS || password !== confirmPassword || !terminos) return
    setLoading(true)
    try {
      await register({ nombres: nombres.trim(), apellidos: apellidos.trim(), mail: email.trim(), pass: password })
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
            <span className="text-sm sm:text-base text-gray-600 hidden sm:inline">¿Ya tienes cuenta?</span>
            <Button color="primary" size="sm" onPress={() => navigate('/login', { state: location.state })}>
              Ingresar
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardBody className="gap-6 p-4 sm:p-8">
            <div className="text-center mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">Crear Cuenta</h1>
              <p className="text-sm sm:text-base text-gray-600">Únete a Jacha Aru Consultas y accede a datos de investigación</p>
            </div>

            {error && <Alert color="danger" variant="flat" title={error} />}

            <form onSubmit={handleRegister} className="flex flex-col gap-4" noValidate>
              <Input
                label="Nombres"
                placeholder="Juan"
                autoComplete="given-name"
                value={nombres}
                onValueChange={setNombres}
                isRequired
                minLength={2}
                maxLength={50}
                isInvalid={submitted && nombres.trim().length < 2}
                errorMessage="Ingresa al menos 2 caracteres"
                variant="bordered"
              />
              <Input
                label="Apellidos"
                placeholder="Pérez"
                autoComplete="family-name"
                value={apellidos}
                onValueChange={setApellidos}
                isRequired
                maxLength={50}
                isInvalid={submitted && apellidos.trim().length < 2}
                errorMessage="Ingresa al menos 2 caracteres"
                variant="bordered"
              />
              <Input
                type="email"
                label="Correo Electrónico"
                placeholder="nombre@institucion.bo"
                autoComplete="email"
                value={email}
                onValueChange={setEmail}
                isRequired
                isInvalid={submitted && !/^\S+@\S+\.\S+$/.test(email.trim())}
                errorMessage="Ingresa un correo válido"
                variant="bordered"
              />
              <Input
                type="password"
                label="Contraseña"
                placeholder="••••••••"
                autoComplete="new-password"
                description={`Mínimo ${MIN_PASS} caracteres`}
                value={password}
                onValueChange={setPassword}
                isRequired
                isInvalid={passCorta || (submitted && password.length < MIN_PASS)}
                errorMessage={`La contraseña debe tener al menos ${MIN_PASS} caracteres`}
                variant="bordered"
              />
              <Input
                type="password"
                label="Confirmar Contraseña"
                placeholder="••••••••"
                autoComplete="new-password"
                value={confirmPassword}
                onValueChange={setConfirmPassword}
                isRequired
                isInvalid={noCoincide || (submitted && confirmPassword !== password)}
                errorMessage="Las contraseñas no coinciden"
                variant="bordered"
              />

              <div>
                <Checkbox size="sm" isSelected={terminos} onValueChange={setTerminos} isInvalid={terminosError}>
                  Acepto los términos y condiciones
                </Checkbox>
                {terminosError && <p className="text-xs text-danger mt-1">Debes aceptar los términos para continuar.</p>}
              </div>

              <Button
                type="submit"
                color="primary"
                size="lg"
                className="w-full"
                isLoading={loading}
                isDisabled={!nombres.trim() || !apellidos.trim() || !email.trim()}
              >
                Crear Cuenta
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
