import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, CardBody, Chip, Input, Select, SelectItem, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader'
import LineChart from '../components/LineChart'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import { getIndicadores, getSerie } from '../services/catalogo'
import type { IndicadorCatalogo, Serie } from '../types/api'
import { apiError } from '../api/client'
import { formatNumero } from '../lib/consultas'
import { ChartLine, Search, TrendingDown } from 'lucide-react'

interface Grupo {
  categoria: string
  temas: { tema: string; indicadores: IndicadorCatalogo[] }[]
}

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function agrupar(lista: IndicadorCatalogo[]): Grupo[] {
  const cats = new Map<string, Map<string, IndicadorCatalogo[]>>()
  for (const ind of lista) {
    const temas = cats.get(ind.categoria) ?? new Map<string, IndicadorCatalogo[]>()
    temas.set(ind.tema, [...(temas.get(ind.tema) ?? []), ind])
    cats.set(ind.categoria, temas)
  }
  return [...cats.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'es'))
    .map(([categoria, temas]) => ({
      categoria,
      temas: [...temas.entries()]
        .sort(([a], [b]) => a.localeCompare(b, 'es'))
        .map(([tema, indicadores]) => ({
          tema,
          indicadores: [...indicadores].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
        })),
    }))
}

export default function EstadisticasPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const detalleRef = useRef<HTMLDivElement>(null)

  const [indicadores, setIndicadores] = useState<IndicadorCatalogo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [busqueda, setBusqueda] = useState('')

  const [serie, setSerie] = useState<Serie | null>(null)
  const [serieLoading, setSerieLoading] = useState(false)
  const [serieError, setSerieError] = useState<string | null>(null)

  const indicadorId = Number(params.get('indicador')) || null
  const seleccionado = indicadores.find((i) => i.id === indicadorId) ?? null
  const desgParam = Number(params.get('desagregacion')) || null
  const desegregacionId =
    seleccionado && seleccionado.desegregaciones.some((d) => d.id === desgParam)
      ? desgParam
      : (seleccionado?.desegregaciones[0]?.id ?? null)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    getIndicadores()
      .then((data) => activo && setIndicadores(data))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  useEffect(() => {
    if (!indicadorId || !desegregacionId) {
      setSerie(null)
      return
    }
    let activo = true
    setSerieLoading(true)
    setSerieError(null)
    getSerie(indicadorId, desegregacionId)
      .then((s) => activo && setSerie(s))
      .catch((e) => activo && setSerieError(apiError(e)))
      .finally(() => activo && setSerieLoading(false))
    return () => {
      activo = false
    }
  }, [indicadorId, desegregacionId])

  const grupos = useMemo(() => {
    const q = normalizar(busqueda.trim())
    const filtrados = q
      ? indicadores.filter((i) =>
          normalizar(`${i.nombre} ${i.tema} ${i.categoria} ${i.codigo ?? ''} ${i.fuentes}`).includes(q),
        )
      : indicadores
    return agrupar(filtrados)
  }, [indicadores, busqueda])

  const seleccionar = (id: number) => {
    setParams({ indicador: String(id) }, { replace: false })
    // En móvil el detalle queda debajo de la lista: se lleva la vista hacia él.
    requestAnimationFrame(() => {
      if (window.innerWidth < 1024) detalleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const cambiarDesagregacion = (id: number) => {
    if (!indicadorId) return
    setParams({ indicador: String(indicadorId), desagregacion: String(id) }, { replace: true })
  }

  const desg = seleccionado?.desegregaciones.find((d) => d.id === desegregacionId)
  const puntos = serie?.puntos ?? []

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Estadísticas de Bolivia</h1>
          <p className="text-gray-600">
            Explora los indicadores del catálogo de Fundación ARU: elige uno para ver su ficha, su serie histórica y solicitar el dato.
          </p>
        </div>

        <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />

        {loading ? (
          <Loading label="Cargando indicadores…" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-6 items-start">
            {/* Lista agrupada categoría → tema */}
            <Card className="lg:sticky lg:top-20">
              <CardBody className="p-4 gap-4">
                <Input
                  type="search"
                  aria-label="Buscar indicador"
                  placeholder="Buscar indicador, tema o fuente…"
                  value={busqueda}
                  onValueChange={setBusqueda}
                  isClearable
                  onClear={() => setBusqueda('')}
                  variant="bordered"
                  startContent={<Search className="h-4 w-4 text-aru-gris-400" aria-hidden="true" />}
                />
                <p className="text-xs text-gray-500">
                  {grupos.reduce((n, g) => n + g.temas.reduce((m, t) => m + t.indicadores.length, 0), 0)} indicadores
                </p>
                <nav aria-label="Indicadores" className="space-y-4 lg:max-h-[calc(100vh-260px)] lg:overflow-y-auto pr-1">
                  {grupos.length === 0 && <p className="text-sm text-gray-600">Sin resultados para “{busqueda}”.</p>}
                  {grupos.map((g) => (
                    <section key={g.categoria}>
                      <h2 className="text-sm font-bold uppercase tracking-wide text-primary mb-2">{g.categoria}</h2>
                      {g.temas.map((t) => (
                        <div key={t.tema} className="mb-3">
                          <h3 className="text-xs font-semibold text-gray-500 mb-1">{t.tema}</h3>
                          <ul className="space-y-1">
                            {t.indicadores.map((ind) => {
                              const activo = ind.id === indicadorId
                              return (
                                <li key={ind.id}>
                                  <button
                                    type="button"
                                    onClick={() => seleccionar(ind.id)}
                                    aria-current={activo ? 'true' : undefined}
                                    className={`w-full text-left text-sm rounded-lg px-3 py-2 transition-colors ${
                                      activo ? 'bg-primary text-white' : 'hover:bg-gray-100'
                                    }`}
                                  >
                                    {ind.nombre}
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                        </div>
                      ))}
                    </section>
                  ))}
                </nav>
              </CardBody>
            </Card>

            {/* Detalle del indicador */}
            <div ref={detalleRef} className="space-y-6 min-w-0 scroll-mt-20">
              {!seleccionado ? (
                <Card>
                  <CardBody>
                    <EmptyState
                      icon={ChartLine}
                      title="Selecciona un indicador"
                      description="Elige un indicador de la lista para ver su descripción, cobertura y serie histórica."
                    />
                  </CardBody>
                </Card>
              ) : (
                <>
                  <Card>
                    <CardBody className="p-4 sm:p-6 gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap gap-2 mb-2">
                            <Chip size="sm" color="primary" variant="flat">{seleccionado.categoria}</Chip>
                            <Chip size="sm" variant="flat">{seleccionado.tema}</Chip>
                            {seleccionado.codigo && <Chip size="sm" variant="bordered">{seleccionado.codigo}</Chip>}
                          </div>
                          <h2 className="text-xl sm:text-2xl font-bold">{seleccionado.nombre}</h2>
                        </div>
                        <Button
                          color="primary"
                          className="shrink-0"
                          isDisabled={!desegregacionId}
                          onPress={() =>
                            navigate(`/consultations/new?indicadorId=${seleccionado.id}&desegregacionId=${desegregacionId}`)
                          }
                        >
                          Solicitar este dato
                        </Button>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div>
                          <dt className="font-semibold text-gray-700">Unidad</dt>
                          <dd>{seleccionado.unidad || '—'}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-gray-700">Cobertura</dt>
                          <dd>
                            {seleccionado.desde && seleccionado.hasta ? `${seleccionado.desde}–${seleccionado.hasta}` : '—'} ·{' '}
                            {formatNumero(seleccionado.valores)} valores
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-gray-700">Fuente</dt>
                          <dd>{seleccionado.fuentes || '—'}</dd>
                        </div>
                      </dl>

                      {seleccionado.descripcion && (
                        <div>
                          <h3 className="font-semibold text-gray-700 text-sm mb-1">Ficha / descripción</h3>
                          <p className="text-sm text-gray-700 whitespace-pre-line">{seleccionado.descripcion}</p>
                        </div>
                      )}
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody className="p-4 sm:p-6 gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold">Serie histórica</h3>
                          <p className="text-sm text-gray-600">
                            {desg ? `${desg.tipo}: ${desg.nombre}` : ''}
                            {seleccionado.unidad ? ` · ${seleccionado.unidad}` : ''}
                          </p>
                        </div>
                        <Select
                          label="Desagregación"
                          size="sm"
                          variant="bordered"
                          className="sm:max-w-xs"
                          selectedKeys={desegregacionId ? [String(desegregacionId)] : []}
                          disallowEmptySelection
                          onSelectionChange={(keys) => {
                            const k = Array.from(keys)[0]
                            if (k !== undefined) cambiarDesagregacion(Number(k))
                          }}
                        >
                          {seleccionado.desegregaciones.map((d) => (
                            <SelectItem key={String(d.id)} textValue={`${d.tipo}: ${d.nombre}`}>
                              {`${d.tipo}: ${d.nombre}`}
                            </SelectItem>
                          ))}
                        </Select>
                      </div>

                      <ErrorAlert message={serieError} />
                      {serieLoading ? (
                        <Loading label="Cargando serie…" />
                      ) : puntos.length === 0 ? (
                        !serieError && <EmptyState icon={TrendingDown} title="Sin datos para esta desagregación" />
                      ) : (
                        <>
                          <LineChart
                            ariaLabel={`Serie de ${seleccionado.nombre}${desg ? `, ${desg.nombre}` : ''}`}
                            unidad={seleccionado.unidad}
                            data={puntos.map((p) => ({ x: p.anio, y: p.valor, label: p.fuente }))}
                          />
                          <div className="overflow-x-auto">
                            <Table aria-label="Valores de la serie" removeWrapper isCompact>
                              <TableHeader>
                                <TableColumn>AÑO</TableColumn>
                                <TableColumn>VALOR</TableColumn>
                                <TableColumn>FUENTE</TableColumn>
                              </TableHeader>
                              <TableBody>
                                {[...puntos]
                                  .sort((a, b) => b.anio - a.anio)
                                  .map((p) => (
                                    <TableRow key={p.filtroId}>
                                      <TableCell>{p.anio}</TableCell>
                                      <TableCell>
                                        {formatNumero(p.valor)}
                                        {seleccionado.unidad ? ` ${seleccionado.unidad}` : ''}
                                      </TableCell>
                                      <TableCell>{p.fuente}</TableCell>
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </div>
                        </>
                      )}
                    </CardBody>
                  </Card>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
