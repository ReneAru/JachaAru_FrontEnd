import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Card, CardBody, Chip, Textarea } from '@heroui/react'
import { isAxiosError } from 'axios'
import { MessagesSquare, Send } from 'lucide-react'
import type { AuthUser, Mensaje, TipoTicket } from '../types/api'
import { enviarMensaje, getMensajes } from '../services/consultas'
import { formatFechaHora, formatRelativo, ROL_LABEL } from '../lib/consultas'
import { apiError } from '../api/client'
import EmptyState from './EmptyState'
import Loading from './Loading'

const MAX = 2000

interface MensajesCardProps {
  tipo: TipoTicket
  consultaId: number
  user: AuthUser
  /** Desactiva el envío (p. ej. consulta cancelada). */
  soloLectura?: boolean
}

export default function MensajesCard({ tipo, consultaId, user, soloLectura = false }: MensajesCardProps) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [loading, setLoading] = useState(true)
  const [sinAcceso, setSinAcceso] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const finRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let activo = true
    getMensajes(tipo, consultaId)
      .then((m) => activo && setMensajes(m))
      .catch((e) => {
        if (!activo) return
        if (isAxiosError(e) && e.response?.status === 403) setSinAcceso(true)
        else setError(apiError(e))
      })
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [tipo, consultaId])

  useEffect(() => {
    const el = finRef.current?.parentElement
    if (el) el.scrollTop = el.scrollHeight
  }, [mensajes.length])

  if (sinAcceso) return null

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const limpio = texto.trim()
    if (!limpio || limpio.length > MAX) return
    setEnviando(true)
    setError(null)
    try {
      const nuevo = await enviarMensaje(tipo, consultaId, limpio)
      setMensajes((prev) => [
        ...prev,
        {
          ...nuevo,
          autorId: nuevo.autorId ?? user.id,
          createdAt: nuevo.createdAt ?? new Date().toISOString(),
          autor: nuevo.autor ?? { id: user.id, nombres: user.nombres, apellidos: user.apellidos, rol: user.rol },
        },
      ])
      setTexto('')
    } catch (err) {
      setError(apiError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-6 gap-4">
        <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
          <MessagesSquare className="h-5 w-5 text-primary" aria-hidden="true" /> Conversación
        </h3>
        {error && <Alert color="danger" variant="flat" title={error} />}
        {loading ? (
          <Loading label="Cargando mensajes…" />
        ) : (
          <div className="max-h-[420px] overflow-y-auto space-y-3 pr-1" role="log" aria-label="Mensajes de la consulta" aria-live="polite">
            {mensajes.length === 0 ? (
              <EmptyState
                icon={MessagesSquare}
                title="Aún no hay mensajes"
                description="Escribe aquí para coordinar con el equipo que atiende la consulta."
              />
            ) : (
              mensajes.map((m) => {
                const propio = m.autorId === user.id
                const nombre = m.autor ? `${m.autor.nombres} ${m.autor.apellidos}` : 'Usuario'
                return (
                  <div key={m.id} className={`flex ${propio ? 'justify-end' : 'justify-start'}`} data-propio={propio}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                        propio ? 'bg-primary text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}
                    >
                      <div className={`flex flex-wrap items-center gap-2 text-xs mb-1 ${propio ? 'text-white/90' : 'text-gray-600'}`}>
                        <span className="font-semibold">{propio ? 'Tú' : nombre}</span>
                        {m.autor?.rol && (
                          <Chip size="sm" variant={propio ? 'solid' : 'flat'} className={propio ? 'bg-white/20 text-white h-5' : 'h-5'}>
                            {ROL_LABEL[m.autor.rol] ?? m.autor.rol}
                          </Chip>
                        )}
                        <time dateTime={m.createdAt} title={formatFechaHora(m.createdAt)}>
                          {formatRelativo(m.createdAt)}
                        </time>
                      </div>
                      <p className="text-sm whitespace-pre-line break-words">{m.texto}</p>
                    </div>
                  </div>
                )
              })
            )}
            <div ref={finRef} />
          </div>
        )}
        {!soloLectura && (
          <form onSubmit={enviar} className="space-y-2">
            <Textarea
              label="Escribe un mensaje"
              variant="bordered"
              minRows={2}
              maxLength={MAX}
              value={texto}
              onValueChange={setTexto}
              description={`${texto.length}/${MAX}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                color="primary"
                isLoading={enviando}
                isDisabled={!texto.trim()}
                startContent={enviando ? undefined : <Send className="h-4 w-4" aria-hidden="true" />}
              >
                Enviar
              </Button>
            </div>
          </form>
        )}
      </CardBody>
    </Card>
  )
}
