import { useEffect, useState } from 'react'
import { Button, Card, CardBody } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import ConsultasTable from '../components/ConsultasTable'
import Loading from '../components/Loading'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { getResumenConsultas, listTodas } from '../services/consultas'
import type { ConsultaConTipo, ConteoEstados, ResumenConsultas } from '../types/api'
import { ESTADOS, TIPOS } from '../lib/consultas'
import { apiError } from '../api/client'
import { AlarmClock, ArrowRight, ChartLine, SlidersHorizontal, Zap } from 'lucide-react'

function totales(resumen: ResumenConsultas | null): ConteoEstados & { vencidas: number } {
  const base = { pendiente: 0, en_proceso: 0, respondida: 0, cancelada: 0, vencidas: 0 }
  if (!resumen) return base
  for (const t of TIPOS) {
    for (const e of ESTADOS) base[e] += resumen[t]?.[e] ?? 0
    base.vencidas += resumen[t]?.vencidas ?? 0
  }
  return base
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [resumen, setResumen] = useState<ResumenConsultas | null>(null)
  const [recientes, setRecientes] = useState<ConsultaConTipo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    Promise.all([getResumenConsultas(), listTodas()])
      .then(([r, lista]) => {
        if (!activo) return
        setResumen(r)
        setRecientes(lista.slice(0, 5))
      })
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  const esInvestigador = user?.rol === 'investigador'
  const esAdmin = user?.rol === 'admin'
  const t = totales(resumen)
  const total = ESTADOS.reduce((n, e) => n + t[e], 0)

  const conVencidas = esInvestigador || esAdmin
  const stats = [
    { label: esAdmin ? 'Consultas totales' : 'Total consultas', value: total, color: 'text-primary', alerta: false },
    { label: 'Pendientes', value: t.pendiente, color: 'text-warning', alerta: false },
    { label: 'En proceso', value: t.en_proceso, color: 'text-secondary', alerta: false },
    { label: 'Respondidas', value: t.respondida, color: 'text-success', alerta: false },
    ...(conVencidas
      ? [{ label: 'Vencidas', value: t.vencidas, color: t.vencidas > 0 ? 'text-danger' : 'text-gray-400', alerta: t.vencidas > 0 }]
      : []),
  ]

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Bienvenido/a, {user?.nombres}</h1>
        <p className="text-gray-600">
          {esInvestigador
            ? 'Tus consultas, las asignadas a ti y aquellas en las que colaboras.'
            : esAdmin
              ? 'Resumen de todas las consultas de la plataforma.'
              : 'Este es el resumen de tus consultas.'}
        </p>
      </div>

      <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />

      {loading ? (
        <Loading />
      ) : (
        <>
          <section
            aria-label="Resumen"
            className={`grid grid-cols-2 gap-3 sm:gap-4 ${conVencidas ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}
          >
            {stats.map((s) => (
              <Card
                key={s.label}
                className={`${s.alerta ? 'border-2 border-danger bg-danger-50' : ''} ${conVencidas && s.label === 'Vencidas' ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <CardBody className="text-center py-4" data-stat={s.label}>
                  <div className={`text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-2 ${s.color}`}>{s.value}</div>
                  <div className={`text-xs sm:text-sm flex items-center justify-center gap-1 ${s.alerta ? 'text-danger font-semibold' : 'text-gray-600'}`}>
                    {s.label === 'Vencidas' && <AlarmClock className="h-3.5 w-3.5" aria-hidden="true" />}
                    {s.label}
                  </div>
                </CardBody>
              </Card>
            ))}
          </section>

          <section>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-xl sm:text-2xl font-bold">
                Consultas recientes
              </h2>
              <Button size="sm" variant="light" color="primary" onPress={() => navigate('/consultations')}>
                Ver todas <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <Card>
              <CardBody className="overflow-x-auto">
                <ConsultasTable
                  ariaLabel="Consultas recientes"
                  items={recientes}
                  showSolicitante={esInvestigador || esAdmin}
                  emptyContent={
                    <EmptyState
                      title={esInvestigador ? 'No tienes consultas propias ni asignadas' : 'Aún no tienes consultas'}
                      description={esInvestigador ? undefined : 'Crea tu primera consulta para obtener datos del catálogo.'}
                    />
                  }
                />
              </CardBody>
            </Card>
          </section>
        </>
      )}

      <section>
        <h2 className="text-xl sm:text-2xl font-bold mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Card isPressable onPress={() => navigate('/consultations/new?tipo=rapidas')} className="hover:scale-105 transition-transform">
            <CardBody className="text-center py-6 sm:py-8">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary" aria-hidden="true"><Zap className="h-7 w-7" strokeWidth={1.75} /></div>
              <h3 className="text-lg sm:text-xl font-semibold">Nueva Consulta Rápida</h3>
            </CardBody>
          </Card>
          <Card isPressable onPress={() => navigate('/consultations/new?tipo=filtros')} className="hover:scale-105 transition-transform">
            <CardBody className="text-center py-6 sm:py-8">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary" aria-hidden="true"><SlidersHorizontal className="h-7 w-7" strokeWidth={1.75} /></div>
              <h3 className="text-lg sm:text-xl font-semibold">Nueva Consulta con Filtro</h3>
            </CardBody>
          </Card>
          <Card isPressable onPress={() => navigate('/estadisticas')} className="hover:scale-105 transition-transform">
            <CardBody className="text-center py-6 sm:py-8">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary" aria-hidden="true"><ChartLine className="h-7 w-7" strokeWidth={1.75} /></div>
              <h3 className="text-lg sm:text-xl font-semibold">Explorar Estadísticas</h3>
            </CardBody>
          </Card>
        </div>
      </section>
    </div>
  )
}
