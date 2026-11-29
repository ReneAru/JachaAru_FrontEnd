import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Avatar, Button, Card, CardBody, Chip, Input } from '@heroui/react'
import { useAuth } from '../hooks/useAuth'
import { changePassword, getTelegram, unlinkTelegram, updateMe } from '../services/usuarios'
import type { TelegramEstado } from '../types/api'
import { apiError } from '../api/client'
import { iniciales, ROL_LABEL } from '../lib/consultas'
import Loading from '../components/Loading'
import { Info, Mail, Send } from 'lucide-react'

type Msg = { tipo: 'success' | 'danger'; texto: string } | null

function DatosCard() {
  const { user, refreshUser } = useAuth()
  const [nombres, setNombres] = useState(user?.nombres ?? '')
  const [apellidos, setApellidos] = useState(user?.apellidos ?? '')
  const [mail, setMail] = useState(user?.mail ?? '')
  const [guardando, setGuardando] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const cambios = {
    ...(nombres.trim() !== user?.nombres ? { nombres: nombres.trim() } : {}),
    ...(apellidos.trim() !== user?.apellidos ? { apellidos: apellidos.trim() } : {}),
    ...(mail.trim() !== user?.mail ? { mail: mail.trim() } : {}),
  }
  const hayCambios = Object.keys(cambios).length > 0
  const invalido = nombres.trim().length < 2 || apellidos.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(mail.trim())

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (!hayCambios || invalido) return
    setGuardando(true)
    setMsg(null)
    try {
      await updateMe(cambios)
      await refreshUser()
      setMsg({ tipo: 'success', texto: 'Datos actualizados.' })
    } catch (err) {
      setMsg({ tipo: 'danger', texto: apiError(err) })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-4">Información Personal</h2>
        <form onSubmit={guardar} className="space-y-4">
          {msg && <Alert color={msg.tipo} variant="flat" title={msg.texto} />}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nombres"
              variant="bordered"
              value={nombres}
              onValueChange={setNombres}
              isRequired
              maxLength={50}
              isInvalid={nombres.trim().length < 2}
              errorMessage="Mínimo 2 caracteres"
            />
            <Input
              label="Apellidos"
              variant="bordered"
              value={apellidos}
              onValueChange={setApellidos}
              isRequired
              maxLength={50}
              isInvalid={apellidos.trim().length < 2}
              errorMessage="Mínimo 2 caracteres"
            />
          </div>
          <Input
            type="email"
            label="Correo Electrónico"
            variant="bordered"
            value={mail}
            onValueChange={setMail}
            isRequired
            isInvalid={!/^\S+@\S+\.\S+$/.test(mail.trim())}
            errorMessage="Correo no válido"
          />
          <div className="flex justify-end">
            <Button type="submit" color="primary" isLoading={guardando} isDisabled={!hayCambios || invalido}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

function PasswordCard() {
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)

  const corta = nueva.length > 0 && nueva.length < 8
  const noCoincide = confirmar.length > 0 && confirmar !== nueva
  const valido = actual.length > 0 && nueva.length >= 8 && nueva === confirmar

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (!valido) return
    setGuardando(true)
    setMsg(null)
    try {
      await changePassword({ actual, nueva })
      setActual('')
      setNueva('')
      setConfirmar('')
      setMsg({ tipo: 'success', texto: 'Contraseña actualizada.' })
    } catch (err) {
      setMsg({ tipo: 'danger', texto: apiError(err) })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-4">Cambiar Contraseña</h2>
        <form onSubmit={guardar} className="space-y-4">
          {msg && <Alert color={msg.tipo} variant="flat" title={msg.texto} />}
          <Input
            type="password"
            label="Contraseña actual"
            autoComplete="current-password"
            variant="bordered"
            value={actual}
            onValueChange={setActual}
            isRequired
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="password"
              label="Nueva contraseña"
              autoComplete="new-password"
              variant="bordered"
              value={nueva}
              onValueChange={setNueva}
              isRequired
              isInvalid={corta}
              errorMessage="Mínimo 8 caracteres"
            />
            <Input
              type="password"
              label="Confirmar nueva contraseña"
              autoComplete="new-password"
              variant="bordered"
              value={confirmar}
              onValueChange={setConfirmar}
              isRequired
              isInvalid={noCoincide}
              errorMessage="Las contraseñas no coinciden"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" color="primary" isLoading={guardando} isDisabled={!valido}>
              Actualizar contraseña
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

/** Estado de los avisos por correo: activo, o sin cuenta SMTP en el servidor. */
function CorreoCard() {
  const { user } = useAuth()
  const [habilitado, setHabilitado] = useState<boolean | null>(null)

  useEffect(() => {
    let activo = true
    getTelegram()
      .then((t) => activo && setHabilitado(t.correoHabilitado ?? null))
      .catch(() => activo && setHabilitado(null))
    return () => {
      activo = false
    }
  }, [])

  return (
    <Card>
      <CardBody className="p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold">
            <Mail className="h-5 w-5 text-primary" aria-hidden="true" /> Notificaciones por correo
          </h2>
          {habilitado === true && (
            <Chip size="sm" color="success" variant="flat">
              Activo
            </Chip>
          )}
          {habilitado === false && (
            <span className="relative group">
              <button
                type="button"
                className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-warning"
                aria-describedby="smtp-ayuda"
              >
                <Chip
                  size="sm"
                  color="warning"
                  variant="flat"
                  className="cursor-help"
                  startContent={<Info className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Actualmente sin clave SMTP
                </Chip>
              </button>
              <span
                id="smtp-ayuda"
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full z-20 mt-2 w-72 rounded-lg bg-gray-900 px-3 py-2 text-xs leading-snug text-white shadow-lg opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              >
                El servidor todavía no tiene configurada la clave de la cuenta de correo (SMTP). Mientras tanto, los avisos
                llegan por Telegram y quedan en el historial de cada consulta.
              </span>
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600">
          {habilitado === false
            ? 'Cuando se configure la cuenta de correo, recibirás los avisos de tus consultas en '
            : 'Recibes los avisos de tus consultas en '}
          <span className="font-medium">{user?.mail}</span>.
        </p>
      </CardBody>
    </Card>
  )
}

function TelegramCard() {
  const [estado, setEstado] = useState<TelegramEstado | null>(null)
  const [loading, setLoading] = useState(true)
  const [accionando, setAccionando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    getTelegram()
      .then((t) => activo && setEstado(t))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  const desvincular = async () => {
    setAccionando(true)
    setError(null)
    try {
      await unlinkTelegram()
      setReload((n) => n + 1)
    } catch (e) {
      setError(apiError(e))
    } finally {
      setAccionando(false)
    }
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold">
            <Send className="h-5 w-5 text-primary" aria-hidden="true" /> Notificaciones por Telegram
          </h2>
          {estado?.habilitado && (
            <Chip size="sm" color={estado.vinculado ? 'success' : 'default'} variant="flat">
              {estado.vinculado ? 'Vinculado' : 'No vinculado'}
            </Chip>
          )}
        </div>
        {error && <Alert color="danger" variant="flat" title={error} />}
        {loading ? (
          <Loading label="Consultando estado…" />
        ) : !estado ? null : !estado.habilitado ? (
          <p className="text-sm text-gray-600">El bot de Telegram aún no está configurado.</p>
        ) : estado.vinculado ? (
          <>
            <p className="text-sm text-gray-700">
              Recibirás avisos de tus consultas en Telegram{estado.bot ? ` a través de @${estado.bot}` : ''}.
            </p>
            <Button color="danger" variant="flat" isLoading={accionando} onPress={desvincular}>
              Desvincular
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-700">
              Vincula tu cuenta para recibir avisos cuando tus consultas sean respondidas. Se abrirá Telegram; pulsa
              “Iniciar” en el chat del bot y luego vuelve aquí.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              {estado.enlace && (
                <Button
                  color="primary"
                  onPress={() => window.open(estado.enlace ?? '', '_blank', 'noopener,noreferrer')}
                >
                  Vincular con Telegram
                </Button>
              )}
              <Button variant="bordered" onPress={() => setReload((n) => n + 1)}>
                Ya lo vinculé
              </Button>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null
  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="text-2xl sm:text-3xl font-bold">Mi Perfil</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card className="h-fit">
          <CardBody className="text-center p-4 sm:p-6 items-center gap-2">
            <Avatar
              name={iniciales(user.nombres, user.apellidos)}
              getInitials={(n) => n}
              className="w-20 h-20 sm:w-24 sm:h-24 text-2xl"
              color="primary"
            />
            <h2 className="text-lg sm:text-xl font-bold">
              {user.nombres} {user.apellidos}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 break-all">{user.mail}</p>
            <Chip color="primary" variant="flat" size="sm">
              {ROL_LABEL[user.rol]}
            </Chip>
          </CardBody>
        </Card>
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* key: reinicia el formulario si cambia la cuenta */}
          <DatosCard key={user.id} />
          <PasswordCard />
          <CorreoCard />
          <TelegramCard />
        </div>
      </div>
    </div>
  )
}
