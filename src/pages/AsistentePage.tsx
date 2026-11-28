import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Button, Card, CardBody, Chip, Spinner, Textarea } from '@heroui/react'
import { Bot, RefreshCw, SendHorizontal, Sparkles } from 'lucide-react'
import ErrorAlert from '../components/ErrorAlert'
import { apiError } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { getEstadoAsistente, preguntarAsistente, reindexarAsistente } from '../services/asistente'
import type { EstadoAsistente, FuenteAsistente, MensajeAsistente } from '../types/api'

interface Turno extends MensajeAsistente {
  fuentes?: FuenteAsistente[]
}

const ORIGEN_LABEL: Record<string, string> = {
  indicador: 'Indicador',
  ficha: 'Ficha metodológica',
  fuente: 'Fuente',
  consulta: 'Consulta anterior',
}

const EJEMPLOS = [
  '¿Qué indicadores de pobreza están disponibles?',
  '¿Cuál fue la inflación en los últimos años?',
  '¿Cómo se mide la brecha de pobreza?',
]

export default function AsistentePage() {
  const { user } = useAuth()
  const [turnos, setTurnos] = useState<Turno[]>([])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const finRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turnos, enviando])

  const enviar = async (pregunta: string) => {
    const limpia = pregunta.trim()
    if (!limpia || enviando) return
    const historial = turnos.map(({ role, content }) => ({ role, content }))
    setTurnos((t) => [...t, { role: 'user', content: limpia }])
    setTexto('')
    setError(null)
    setEnviando(true)
    try {
      const r = await preguntarAsistente(limpia, historial)
      setTurnos((t) => [...t, { role: 'assistant', content: r.respuesta, fuentes: r.fuentes }])
    } catch (e) {
      setError(apiError(e))
      setTurnos((t) => t.slice(0, -1))
      setTexto(limpia)
    } finally {
      setEnviando(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void enviar(texto)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void enviar(texto)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-primary" aria-hidden="true" />
          Asistente de IA
        </h1>
        <p className="text-gray-600">
          Pregunta sobre los indicadores, fuentes y fichas metodológicas de Fundación ARU. Las respuestas se basan en la
          información del catálogo y en consultas ya atendidas.
        </p>
      </div>

      {user?.rol === 'admin' && <PanelAdmin />}

      <Card>
        <CardBody className="p-4 sm:p-6 space-y-4">
          <div className="space-y-4 min-h-[16rem] max-h-[60vh] overflow-y-auto" aria-live="polite">
            {turnos.length === 0 && !enviando && (
              <div className="flex flex-col items-center text-center gap-3 py-8 text-gray-500">
                <Bot className="h-10 w-10" aria-hidden="true" />
                <p>¿En qué te ayudo? Prueba con alguna de estas preguntas:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {EJEMPLOS.map((ej) => (
                    <Button key={ej} size="sm" variant="flat" onPress={() => void enviar(ej)}>
                      {ej}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {turnos.map((t, i) => (
              <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-wrap break-words ${
                    t.role === 'user' ? 'bg-primary text-white' : 'bg-gray-100 text-foreground'
                  }`}
                >
                  {t.content}
                  {t.fuentes && t.fuentes.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-gray-200 space-y-1">
                      <p className="text-xs font-semibold text-gray-500">Fuentes consultadas</p>
                      <div className="flex flex-wrap gap-1">
                        {t.fuentes.map((f) => (
                          <Chip key={`${f.origen}-${f.origenId}`} size="sm" variant="flat" title={f.titulo}>
                            {ORIGEN_LABEL[f.origen] ?? f.origen}: {f.titulo.length > 40 ? `${f.titulo.slice(0, 40)}…` : f.titulo}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {enviando && (
              <div className="flex items-center gap-2 text-gray-500">
                <Spinner size="sm" />
                <span>Buscando en el catálogo y redactando la respuesta…</span>
              </div>
            )}
            <div ref={finRef} />
          </div>

          <ErrorAlert message={error} />

          <form onSubmit={onSubmit} className="flex gap-2 items-end">
            <Textarea
              aria-label="Tu pregunta"
              placeholder="Escribe tu pregunta… (Enter para enviar, Shift+Enter para nueva línea)"
              value={texto}
              onValueChange={setTexto}
              onKeyDown={onKeyDown}
              minRows={1}
              maxRows={5}
              maxLength={1000}
              isDisabled={enviando}
            />
            <Button
              type="submit"
              color="primary"
              isIconOnly
              aria-label="Enviar pregunta"
              isDisabled={!texto.trim() || enviando}
            >
              <SendHorizontal className="h-5 w-5" aria-hidden="true" />
            </Button>
          </form>
          <p className="text-xs text-gray-500">
            El asistente puede equivocarse. Para datos oficiales o análisis a medida, registra una consulta.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}

/** Estado del proveedor de IA y reindexación manual (solo administradores). */
function PanelAdmin() {
  const [estado, setEstado] = useState<EstadoAsistente | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cargar = () => {
    getEstadoAsistente()
      .then(setEstado)
      .catch((e: unknown) => setError(apiError(e)))
  }

  useEffect(cargar, [])

  const reindexar = async () => {
    setCargando(true)
    setError(null)
    try {
      await reindexarAsistente()
      cargar()
    } catch (e) {
      setError(apiError(e))
    } finally {
      setCargando(false)
    }
  }

  return (
    <Card shadow="sm">
      <CardBody className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
        <div className="flex-1 space-y-1">
          {estado ? (
            <>
              <p>
                <Chip size="sm" color={estado.disponible ? 'success' : 'danger'} variant="flat" className="mr-2">
                  {estado.disponible ? 'Conectado' : 'Sin conexión'}
                </Chip>
                {estado.proveedor} · chat <code>{estado.modeloChat}</code> · embeddings{' '}
                <code>{estado.modeloEmbeddings}</code>
              </p>
              <p className="text-gray-600">
                {estado.fragmentos} fragmentos indexados
                {estado.ultimaIndexacion && ` · última sincronización ${new Date(estado.ultimaIndexacion).toLocaleString()}`}
              </p>
              {estado.ultimoError && <p className="text-danger">Último error: {estado.ultimoError}</p>}
            </>
          ) : (
            <p className="text-gray-500">Cargando estado del asistente…</p>
          )}
          {error && <p className="text-danger">{error}</p>}
        </div>
        <Button
          size="sm"
          variant="bordered"
          startContent={!cargando && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          isLoading={cargando}
          onPress={() => void reindexar()}
        >
          Reindexar
        </Button>
      </CardBody>
    </Card>
  )
}
