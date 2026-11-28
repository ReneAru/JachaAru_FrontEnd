import { useEffect, useMemo, useState } from 'react'
import { Button, Card, CardBody, Checkbox, Input, Pagination, Select, SelectItem, Tab, Tabs } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import ConsultasTable from '../components/ConsultasTable'
import Loading from '../components/Loading'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'
import { listTodas } from '../services/consultas'
import type { ConsultaConTipo, EstadoConsulta, Prioridad, TipoConsulta } from '../types/api'
import { codigoDe, ESTADO_INFO, ESTADOS, pesoPrioridad, PRIORIDAD_INFO, PRIORIDADES, ticketDe, TIPOS, tituloConsulta } from '../lib/consultas'
import { apiError } from '../api/client'
import { ArrowUpDown, Plus, Search } from 'lucide-react'

type TabKey = 'todas' | TipoConsulta
type Orden = 'recientes' | 'prioridad' | 'antiguas'
const PAGE_SIZE = 10

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export default function MyConsultationsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [items, setItems] = useState<ConsultaConTipo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<TabKey>('todas')
  const [estado, setEstado] = useState<EstadoConsulta | ''>('')
  const [busqueda, setBusqueda] = useState('')
  const [prioridad, setPrioridad] = useState<Prioridad | ''>('')
  const [soloVencidas, setSoloVencidas] = useState(false)
  const [orden, setOrden] = useState<Orden>('recientes')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)

  // El filtro de estado se aplica en el servidor (?estado=); tipo y búsqueda en el cliente.
  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    listTodas(estado || undefined)
      .then((d) => activo && setItems(d))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [estado, reload])

  const conteo = useMemo(() => {
    const c: Record<TabKey, number> = { todas: items.length, rapidas: 0, filtros: 0, complejas: 0 }
    for (const i of items) c[i.tipo]++
    return c
  }, [items])

  const filtradas = useMemo(() => {
    const q = normalizar(busqueda.trim())
    const lista = items.filter((i) => {
      if (tab !== 'todas' && i.tipo !== tab) return false
      const t = ticketDe(i.tipo, i.consulta)
      if (prioridad && t?.prioridad !== prioridad) return false
      if (soloVencidas && !t?.vencida) return false
      if (!q) return true
      const u = i.consulta.usuario
      const texto = `#${i.consulta.id} ${codigoDe(i.consulta)} ${tituloConsulta(i.tipo, i.consulta)} ${u ? `${u.nombres} ${u.apellidos}` : ''}`
      return normalizar(texto).includes(q)
    })
    const fecha = (i: ConsultaConTipo) => new Date(i.consulta.createdAt).getTime()
    if (orden === 'prioridad') {
      lista.sort((a, b) => pesoPrioridad(b.tipo, b.consulta) - pesoPrioridad(a.tipo, a.consulta) || fecha(b) - fecha(a))
    } else if (orden === 'antiguas') {
      lista.sort((a, b) => fecha(a) - fecha(b))
    }
    return lista
  }, [items, tab, busqueda, prioridad, soloVencidas, orden])

  const paginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE))
  const paginaActual = Math.min(page, paginas)
  const visibles = filtradas.slice((paginaActual - 1) * PAGE_SIZE, paginaActual * PAGE_SIZE)

  const esInvestigador = user?.rol === 'investigador'
  const esAdmin = user?.rol === 'admin'

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">
          {esInvestigador || esAdmin ? 'Consultas' : 'Mis Consultas'}
          {esInvestigador && (
            <span className="block text-sm font-normal text-gray-600 mt-1">Propias, asignadas a ti y en colaboración</span>
          )}
        </h1>
        <Button
          color="primary"
          className="w-full sm:w-auto"
          startContent={<Plus className="h-4 w-4" aria-hidden="true" />}
          onPress={() => navigate('/consultations/new')}
        >
          Nueva Consulta
        </Button>
      </div>

      <Tabs
        aria-label="Tipo de consulta"
        color="primary"
        variant="underlined"
        selectedKey={tab}
        onSelectionChange={(k) => {
          setTab(k as TabKey)
          setPage(1)
        }}
        classNames={{ base: 'w-full', tabList: 'w-full gap-6 p-0 border-b border-divider overflow-x-auto', tab: 'max-w-fit px-0 h-11', cursor: 'w-full' }}
      >
        <Tab key="todas" title={`Todas (${conteo.todas})`} />
        {TIPOS.map((t) => (
          <Tab
            key={t}
            title={`${t === 'rapidas' ? 'Rápidas' : t === 'filtros' ? 'Con filtro' : 'Complejas'} (${conteo[t]})`}
          />
        ))}
      </Tabs>

      <Card>
        <CardBody className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Input
              type="search"
              aria-label="Buscar consultas"
              placeholder="Buscar por código, indicador o texto…"
              className="sm:col-span-2 lg:col-span-4"
              value={busqueda}
              onValueChange={(v) => {
                setBusqueda(v)
                setPage(1)
              }}
              isClearable
              onClear={() => setBusqueda('')}
              variant="bordered"
              startContent={<Search className="h-4 w-4 text-aru-gris-400" aria-hidden="true" />}
            />
            <Select
              aria-label="Filtrar por estado"
              placeholder="Todos los estados"
              variant="bordered"
              selectedKeys={estado ? [estado] : []}
              onSelectionChange={(keys) => {
                setEstado((Array.from(keys)[0] as EstadoConsulta | undefined) ?? '')
                setPage(1)
              }}
            >
              {ESTADOS.map((e) => (
                <SelectItem key={e}>{ESTADO_INFO[e].label}</SelectItem>
              ))}
            </Select>
            <Select
              aria-label="Filtrar por prioridad"
              placeholder="Todas las prioridades"
              variant="bordered"
              selectedKeys={prioridad ? [prioridad] : []}
              onSelectionChange={(keys) => {
                setPrioridad((Array.from(keys)[0] as Prioridad | undefined) ?? '')
                setPage(1)
              }}
            >
              {PRIORIDADES.map((p) => (
                <SelectItem key={p}>{PRIORIDAD_INFO[p].label}</SelectItem>
              ))}
            </Select>
            <Select
              aria-label="Ordenar por"
              variant="bordered"
              selectedKeys={[orden]}
              disallowEmptySelection
              startContent={<ArrowUpDown className="h-4 w-4 text-aru-gris-400" aria-hidden="true" />}
              onSelectionChange={(keys) => setOrden((Array.from(keys)[0] as Orden | undefined) ?? 'recientes')}
            >
              <SelectItem key="recientes">Más recientes</SelectItem>
              <SelectItem key="prioridad">Mayor prioridad</SelectItem>
              <SelectItem key="antiguas">Más antiguas</SelectItem>
            </Select>
            <Checkbox
              isSelected={soloVencidas}
              onValueChange={(v) => {
                setSoloVencidas(v)
                setPage(1)
              }}
              color="danger"
            >
              Solo vencidas
            </Checkbox>
          </div>
        </CardBody>
      </Card>

      <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />

      <Card>
        <CardBody className="overflow-x-auto">
          {loading ? (
            <Loading />
          ) : (
            <ConsultasTable
              ariaLabel="Lista de consultas"
              items={visibles}
              showTipo={tab === 'todas'}
              showSolicitante={esInvestigador || esAdmin}
              showInvestigador={tab !== 'rapidas'}
              emptyContent={
                <EmptyState
                  title="No hay consultas que coincidan"
                  description={busqueda || estado || prioridad || soloVencidas ? 'Prueba con otros filtros.' : undefined}
                />
              }
              bottomContent={
                paginas > 1 ? (
                  <div className="flex w-full justify-center">
                    <Pagination
                      showControls
                      color="primary"
                      page={paginaActual}
                      total={paginas}
                      onChange={setPage}
                      aria-label="Paginación de consultas"
                    />
                  </div>
                ) : undefined
              }
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
