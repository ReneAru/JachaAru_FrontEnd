import { useEffect, useState } from 'react'
import { Card, CardBody } from '@heroui/react'
import { CircleDot, History } from 'lucide-react'
import type { HistorialEntrada, TipoConsulta } from '../types/api'
import { getHistorial } from '../services/consultas'
import { ACCION_INFO, formatFechaHora } from '../lib/consultas'
import { apiError } from '../api/client'
import EmptyState from './EmptyState'
import ErrorAlert from './ErrorAlert'
import Loading from './Loading'

interface HistorialCardProps {
  tipo: TipoConsulta
  consultaId: number
  /** Cambia para volver a cargar el historial tras una acción. */
  refreshKey: number
}

export default function HistorialCard({ tipo, consultaId, refreshKey }: HistorialCardProps) {
  const [items, setItems] = useState<HistorialEntrada[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    setError(null)
    getHistorial(tipo, consultaId)
      .then((h) => activo && setItems(h))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [tipo, consultaId, refreshKey])

  return (
    <Card>
      <CardBody className="p-4 sm:p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <History className="h-5 w-5 text-primary" aria-hidden="true" /> Historial
        </h3>
        <ErrorAlert message={error} />
        {loading ? (
          <Loading label="Cargando historial…" />
        ) : items.length === 0 ? (
          !error && <EmptyState icon={History} title="Sin movimientos registrados" />
        ) : (
          <ol className="relative border-l border-aru-gris-200 ml-3 space-y-4" aria-label="Historial de la consulta">
            {items.map((h) => {
              const info = ACCION_INFO[h.accion as keyof typeof ACCION_INFO]
              const Icon = info?.icon ?? CircleDot
              const alerta = h.accion === 'vencida' || h.accion === 'cancelada'
              return (
                <li key={h.id} className="ml-5" data-accion={h.accion}>
                  <span
                    className={`absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${
                      alerta ? 'bg-danger-50 text-danger' : 'bg-primary-50 text-primary'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-sm font-semibold">{info?.label ?? h.accion}</p>
                  {h.detalle && <p className="text-sm text-gray-700">{h.detalle}</p>}
                  <p className="text-xs text-gray-500">
                    <time dateTime={h.fecha}>{formatFechaHora(h.fecha)}</time>
                    {h.actor ? ` · ${h.actor}` : ''}
                  </p>
                </li>
              )
            })}
          </ol>
        )}
      </CardBody>
    </Card>
  )
}
