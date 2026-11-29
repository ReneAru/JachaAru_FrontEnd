import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Button, Chip, Spinner, Textarea } from '@heroui/react'
import { Bot, MessageCircle, RotateCcw, SendHorizontal, X } from 'lucide-react'
import { apiError } from '../api/client'
import { preguntarAsistente } from '../services/asistente'
import type { FuenteAsistente, MensajeAsistente } from '../types/api'

interface Turno extends MensajeAsistente {
  fuentes?: FuenteAsistente[]
}

const CLAVE = 'asistente-conversacion'

const ORIGEN_LABEL: Record<string, string> = {
  indicador: 'Indicador',
  ficha: 'Ficha',
  fuente: 'Fuente',
  consulta: 'Consulta anterior',
}

const EJEMPLOS = [
  '¿Qué indicadores de pobreza hay?',
  '¿Cuál fue la inflación reciente?',
  '¿Cómo se mide la brecha de pobreza?',
]

/** Muestra las negritas en formato markdown (**texto**) que usan los modelos de lenguaje. */
function conNegritas(texto: string) {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith('**') && parte.endsWith('**') && parte.length > 4 ? (
      <strong key={i}>{parte.slice(2, -2)}</strong>
    ) : (
      parte
    ),
  )
}

function leerConversacion(): Turno[] {
  try {
    const raw = sessionStorage.getItem(CLAVE)
    return raw ? (JSON.parse(raw) as Turno[]) : []
  } catch {
    return []
  }
}

/** Chat del asistente de IA, flotante y disponible en todas las pantallas. */
export default function AsistenteWidget() {
  const [abierto, setAbierto] = useState(false)
  const [turnos, setTurnos] = useState<Turno[]>(leerConversacion)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const finRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(turnos.slice(-20)))
    } catch {
      // Sin almacenamiento disponible: la conversación dura lo que la pestaña.
    }
  }, [turnos])

  useEffect(() => {
    if (abierto) finRef.current?.scrollIntoView({ block: 'end' })
  }, [turnos, enviando, abierto])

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

  if (!abierto) {
    return (
      <Button
        isIconOnly
        color="primary"
        radius="full"
        size="lg"
        aria-label="Abrir asistente de IA"
        className="fixed bottom-5 right-5 z-50 h-14 w-14 shadow-lg"
        onPress={() => setAbierto(true)}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </Button>
    )
  }

  return (
    <section
      aria-label="Asistente de IA"
      className="fixed z-50 bottom-0 right-0 sm:bottom-5 sm:right-5 w-full sm:w-[400px] h-[100dvh] sm:h-[600px] sm:max-h-[calc(100dvh-2.5rem)] flex flex-col bg-white sm:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
    >
      <header className="flex items-center gap-2 px-4 py-3 bg-primary text-white">
        <Bot className="h-5 w-5" aria-hidden="true" />
        <div className="flex-1 leading-tight">
          <p className="font-semibold">Asistente Jacha Aru</p>
          <p className="text-xs opacity-80">Responde con el catálogo de Fundación ARU</p>
        </div>
        {turnos.length > 0 && (
          <Button
            isIconOnly
            size="sm"
            variant="light"
            className="text-white"
            aria-label="Nueva conversación"
            title="Nueva conversación"
            isDisabled={enviando}
            onPress={() => {
              setTurnos([])
              setError(null)
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
        <Button
          isIconOnly
          size="sm"
          variant="light"
          className="text-white"
          aria-label="Cerrar asistente"
          onPress={() => setAbierto(false)}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3" aria-live="polite">
        {turnos.length === 0 && !enviando && (
          <div className="flex flex-col items-center text-center gap-3 py-6 text-gray-500 text-sm">
            <Bot className="h-9 w-9" aria-hidden="true" />
            <p>Pregúntame sobre indicadores, fuentes y fichas metodológicas.</p>
            <div className="flex flex-col gap-2 w-full">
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
              className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words ${
                t.role === 'user' ? 'bg-primary text-white' : 'bg-gray-100 text-foreground'
              }`}
            >
              {t.role === 'assistant' ? conNegritas(t.content) : t.content}
              {t.fuentes && t.fuentes.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-1">
                  {t.fuentes.slice(0, 4).map((f) => (
                    <Chip key={`${f.origen}-${f.origenId}`} size="sm" variant="flat" title={f.titulo}>
                      {ORIGEN_LABEL[f.origen] ?? f.origen}: {f.titulo.length > 28 ? `${f.titulo.slice(0, 28)}…` : f.titulo}
                    </Chip>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {enviando && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Spinner size="sm" />
            <span>Pensando… puede tardar un momento.</span>
          </div>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
        <div ref={finRef} />
      </div>

      <form onSubmit={onSubmit} className="border-t border-gray-200 p-3 space-y-1">
        <div className="flex gap-2 items-end">
          <Textarea
            aria-label="Tu pregunta"
            placeholder="Escribe tu pregunta…"
            value={texto}
            onValueChange={setTexto}
            onKeyDown={onKeyDown}
            minRows={1}
            maxRows={4}
            maxLength={1000}
            isDisabled={enviando}
          />
          <Button type="submit" color="primary" isIconOnly aria-label="Enviar pregunta" isDisabled={!texto.trim() || enviando}>
            <SendHorizontal className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
        <p className="text-[11px] text-gray-500">Puede equivocarse. Para datos oficiales, registra una consulta.</p>
      </form>
    </section>
  )
}
