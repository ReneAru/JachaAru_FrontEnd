import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, Input, Link, Select, SelectItem, Textarea } from '@heroui/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getOpciones } from '../services/catalogo'
import { createCompleja, createFiltro, createRapida } from '../services/consultas'
import { getInvestigadores } from '../services/investigadores'
import type { ConsultaRapida, FiltroResuelto, InvestigadorPublico, Opcion, OpcionesQuery, Prioridad, TipoConsulta } from '../types/api'
import { apiError } from '../api/client'
import { codigoDe, formatNumero, hoyISO, isTipoConsulta, PRIORIDAD_INFO, PRIORIDADES, TIPO_INFO } from '../lib/consultas'
import EstadoChip from '../components/EstadoChip'
import PrioridadChip from '../components/PrioridadChip'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'

type Nivel = 'categoriaId' | 'temaId' | 'indicadorId' | 'desegregacionId' | 'yearId'
const NIVELES: Nivel[] = ['categoriaId', 'temaId', 'indicadorId', 'desegregacionId', 'yearId']

interface Listas {
  categorias: Opcion[]
  temas: Opcion[]
  indicadores: Opcion[]
  desegregaciones: Opcion[]
  years: Opcion[]
}

const LISTAS_VACIAS: Listas = { categorias: [], temas: [], indicadores: [], desegregaciones: [], years: [] }
// Lista que se llena al elegir cada nivel (la del siguiente paso de la cascada).
const LISTA_SIGUIENTE: Record<Nivel, keyof Listas | null> = {
  categoriaId: 'temas',
  temaId: 'indicadores',
  indicadorId: 'desegregaciones',
  desegregacionId: 'years',
  yearId: null,
}

const TIPO_CARDS: { tipo: TipoConsulta; desc: string; bullets: string[] }[] = [
  {
    tipo: 'rapidas',
    desc: 'Obtén al instante un dato del catálogo oficial.',
    bullets: ['Indicador, desagregación y año', 'Respuesta inmediata', 'Sin costo'],
  },
  {
    tipo: 'filtros',
    desc: 'Un dato del catálogo revisado por un investigador.',
    bullets: ['Mismos filtros del catálogo', 'Investigador asignado', 'Fecha límite opcional'],
  },
  {
    tipo: 'complejas',
    desc: 'Análisis a medida descrito con tus propias palabras.',
    bullets: ['Texto libre (hasta 1000 caracteres)', 'Área temática opcional', 'Investigador especializado'],
  },
]

const PASOS = ['Tipo', 'Datos', 'Revisar']
const MAX_TEXTO = 1000

export default function NewConsultationPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const tipoParam = params.get('tipo') ?? undefined
  const indicadorParam = Number(params.get('indicadorId')) || null
  const desgParam = Number(params.get('desegregacionId')) || null

  const [tipo, setTipo] = useState<TipoConsulta | null>(
    isTipoConsulta(tipoParam) ? tipoParam : indicadorParam ? 'rapidas' : null,
  )
  const [step, setStep] = useState<1 | 2 | 3>(isTipoConsulta(tipoParam) || indicadorParam ? 2 : 1)

  const [sel, setSel] = useState<OpcionesQuery>({})
  const [listas, setListas] = useState<Listas>(LISTAS_VACIAS)
  const [cargando, setCargando] = useState<keyof Listas | 'filtro' | null>('categorias')
  const [filtro, setFiltro] = useState<FiltroResuelto | null>(null)
  const seq = useRef(0)

  const [investigadores, setInvestigadores] = useState<InvestigadorPublico[]>([])
  const [investigadorId, setInvestigadorId] = useState<string>('')
  const [endDate, setEndDate] = useState('')
  const [texto, setTexto] = useState('')
  const [categoriaCompleja, setCategoriaCompleja] = useState<string>('')
  const [prioridad, setPrioridad] = useState<Prioridad>('media')

  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState<ConsultaRapida | null>(null)

  // Carga inicial: categorías y, si se llega desde /estadisticas, la cascada precargada.
  useEffect(() => {
    let activo = true
    const id = ++seq.current
    const cargar = async () => {
      const base = await getOpciones({})
      if (!activo || id !== seq.current) return
      const nuevas: Listas = { ...LISTAS_VACIAS, categorias: base.categorias }
      let nuevaSel: OpcionesQuery = {}
      if (indicadorParam) {
        const r = await getOpciones({ indicadorId: indicadorParam })
        const categoriaId = r.categorias[0]?.id
        const temaId = r.temas[0]?.id
        if (categoriaId && temaId) {
          const [rc, rt] = await Promise.all([getOpciones({ categoriaId }), getOpciones({ categoriaId, temaId })])
          nuevas.temas = rc.temas
          nuevas.indicadores = rt.indicadores
          nuevas.desegregaciones = r.desegregaciones
          nuevaSel = { categoriaId, temaId, indicadorId: indicadorParam }
          if (desgParam && r.desegregaciones.some((d) => d.id === desgParam)) {
            const rd = await getOpciones({ ...nuevaSel, desegregacionId: desgParam })
            nuevas.years = rd.years
            nuevaSel.desegregacionId = desgParam
          }
        }
      }
      if (!activo || id !== seq.current) return
      setListas(nuevas)
      setSel(nuevaSel)
    }
    cargar()
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setCargando(null))
    return () => {
      activo = false
    }
  }, [indicadorParam, desgParam])

  // Investigadores: solo para consultas con filtro o complejas.
  useEffect(() => {
    if (tipo !== 'filtros' && tipo !== 'complejas') return
    if (investigadores.length > 0) return
    let activo = true
    getInvestigadores()
      .then((d) => activo && setInvestigadores(d))
      .catch(() => undefined)
    return () => {
      activo = false
    }
  }, [tipo, investigadores.length])

  /** Cambia un nivel de la cascada: limpia los inferiores y carga la lista del siguiente. */
  const elegir = async (nivel: Nivel, valor: number | undefined) => {
    const idx = NIVELES.indexOf(nivel)
    const nuevaSel: OpcionesQuery = {}
    for (const n of NIVELES.slice(0, idx)) if (sel[n] !== undefined) nuevaSel[n] = sel[n]
    if (valor !== undefined) nuevaSel[nivel] = valor
    setSel(nuevaSel)
    setFiltro(null)
    setError(null)

    const siguiente = LISTA_SIGUIENTE[nivel]
    setListas((prev) => {
      const limpio = { ...prev }
      const orden: (keyof Listas)[] = ['temas', 'indicadores', 'desegregaciones', 'years']
      const desde = siguiente ? orden.indexOf(siguiente) : orden.length
      for (const k of orden.slice(desde)) limpio[k] = []
      return limpio
    })
    if (valor === undefined) return

    const id = ++seq.current
    setCargando(siguiente ?? 'filtro')
    try {
      const r = await getOpciones(nuevaSel)
      if (id !== seq.current) return
      if (siguiente) {
        setListas((prev) => ({ ...prev, [siguiente]: r[siguiente] }))
      } else {
        const f = r.filtros[0] ?? null
        setFiltro(f)
        if (!f) setError('No hay un dato publicado para esa combinación. Prueba con otro año o desagregación.')
      }
    } catch (e) {
      if (id === seq.current) setError(apiError(e))
    } finally {
      if (id === seq.current) setCargando(null)
    }
  }

  const usaCatalogo = tipo === 'rapidas' || tipo === 'filtros'
  const datosCompletos = usaCatalogo ? Boolean(filtro) : texto.trim().length > 0 && texto.length <= MAX_TEXTO

  const enviar = async () => {
    if (!tipo) return
    setEnviando(true)
    setError(null)
    try {
      const inv = investigadorId ? Number(investigadorId) : undefined
      const fecha = endDate || undefined
      if (tipo === 'rapidas' && filtro) {
        const c = await createRapida({ filtroId: filtro.id })
        setResultado(c)
      } else if (tipo === 'filtros' && filtro) {
        const c = await createFiltro({ filtroId: filtro.id, investigadorId: inv, endDate: fecha, prioridad })
        navigate(`/consultations/filtros/${c.id}`)
      } else if (tipo === 'complejas') {
        const c = await createCompleja({
          consulta: texto.trim(),
          categoriaId: categoriaCompleja ? Number(categoriaCompleja) : undefined,
          investigadorId: inv,
          endDate: fecha,
          prioridad,
        })
        navigate(`/consultations/complejas/${c.id}`)
      }
    } catch (e) {
      setError(apiError(e))
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = () => {
    setResultado(null)
    setStep(1)
    setTipo(null)
    setTexto('')
    setInvestigadorId('')
    setEndDate('')
    setCategoriaCompleja('')
    setPrioridad('media')
    void elegir('categoriaId', undefined)
  }

  const selectProps = (nivel: Nivel, label: string, items: Opcion[], lista: keyof Listas, prev?: Nivel) => ({
    label,
    variant: 'bordered' as const,
    placeholder: prev && sel[prev] === undefined ? 'Elige el paso anterior' : `Seleccionar ${label.toLowerCase()}…`,
    isDisabled: (prev !== undefined && sel[prev] === undefined) || (items.length === 0 && cargando !== lista),
    isLoading: cargando === lista,
    selectedKeys: sel[nivel] !== undefined ? [String(sel[nivel])] : [],
    onSelectionChange: (keys: 'all' | Set<React.Key>) => {
      const k = keys === 'all' ? undefined : Array.from(keys)[0]
      void elegir(nivel, k !== undefined ? Number(k) : undefined)
    },
    children: items.map((o) => <SelectItem key={String(o.id)}>{o.nombre}</SelectItem>),
  })

  const investigadorSelect = (
    <Select
      label="Investigador (opcional)"
      variant="bordered"
      placeholder="Asignación automática según el área"
      selectedKeys={investigadorId ? [investigadorId] : []}
      onSelectionChange={(keys) => setInvestigadorId((Array.from(keys)[0] as string | undefined) ?? '')}
      description="Si no eliges, se asigna al investigador del área con menos carga."
    >
      {investigadores.map((i) => (
        <SelectItem key={String(i.id)} textValue={`${i.nombre} ${i.apellido}`}>
          {i.nombre} {i.apellido}
          {i.especialidad ? <span className="text-gray-500"> · {i.especialidad}</span> : null}
        </SelectItem>
      ))}
    </Select>
  )

  const prioridadSelect = (
    <Select
      label="Prioridad"
      variant="bordered"
      selectedKeys={[prioridad]}
      disallowEmptySelection
      onSelectionChange={(keys) => setPrioridad((Array.from(keys)[0] as Prioridad | undefined) ?? 'media')}
      description="Ayuda al equipo a ordenar su trabajo."
    >
      {PRIORIDADES.map((p) => (
        <SelectItem key={p}>{PRIORIDAD_INFO[p].label}</SelectItem>
      ))}
    </Select>
  )

  const fechaInput = (
    <Input
      type="date"
      label="Fecha límite (opcional)"
      variant="bordered"
      placeholder=" "
      min={hoyISO()}
      value={endDate}
      onValueChange={setEndDate}
    />
  )

  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="text-2xl sm:text-3xl font-bold">Crear Nueva Consulta</h1>

      <ol className="flex items-center justify-between max-w-md" aria-label="Pasos">
        {PASOS.map((p, idx) => {
          const n = idx + 1
          const activo = n === step
          const hecho = n < step || Boolean(resultado)
          return (
            <li key={p} className="flex flex-col items-center min-w-[60px]" aria-current={activo ? 'step' : undefined}>
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base ${
                  activo || hecho ? 'bg-primary text-white' : 'bg-gray-300 text-gray-600'
                }`}
              >
                {hecho && !activo ? <Check className="h-4 w-4" aria-hidden="true" /> : n}
              </div>
              <span className="text-xs sm:text-sm mt-2">{p}</span>
            </li>
          )
        })}
      </ol>

      {error && <Alert color="danger" variant="flat" title={error} />}

      {step === 1 && (
        <Card>
          <CardBody className="p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Paso 1: Selecciona el Tipo de Consulta</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8" role="radiogroup" aria-label="Tipo de consulta">
              {TIPO_CARDS.map((c) => {
                const activo = tipo === c.tipo
                return (
                  <Card
                    key={c.tipo}
                    isPressable
                    onPress={() => setTipo(c.tipo)}
                    className={`border-2 ${activo ? 'border-primary bg-primary-50' : 'border-transparent'}`}
                    role="radio"
                    aria-checked={activo}
                  >
                    <CardBody className="text-center p-6">
                      <TipoIcono tipo={c.tipo} />
                      <h3 className="text-xl font-bold mb-2">{TIPO_INFO[c.tipo].label}</h3>
                      <p className="text-gray-600 mb-4">{c.desc}</p>
                      <ul className="text-left text-sm text-gray-600 space-y-1">
                        {c.bullets.map((b) => (
                          <li key={b}>• {b}</li>
                        ))}
                      </ul>
                    </CardBody>
                  </Card>
                )
              })}
            </div>
            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-4">
              <Button variant="bordered" className="w-full sm:w-auto" onPress={() => navigate('/consultations')}>
                Cancelar
              </Button>
              <Button color="primary" className="w-full sm:w-auto" isDisabled={!tipo} onPress={() => setStep(2)}>
                Siguiente paso <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 2 && tipo && (
        <Card>
          <CardBody className="p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-1">Paso 2: {TIPO_INFO[tipo].label}</h2>
            <p className="text-gray-600 mb-4 sm:mb-6">
              {usaCatalogo
                ? 'Elige el dato del catálogo: cada selección filtra las opciones siguientes.'
                : 'Describe con detalle qué información necesitas.'}
            </p>

            {usaCatalogo ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select {...selectProps('categoriaId', 'Categoría', listas.categorias, 'categorias')} isRequired />
                  <Select {...selectProps('temaId', 'Tema', listas.temas, 'temas', 'categoriaId')} isRequired />
                  <Select
                    {...selectProps('indicadorId', 'Indicador', listas.indicadores, 'indicadores', 'temaId')}
                    isRequired
                    className="md:col-span-2"
                  />
                  <Select
                    {...selectProps('desegregacionId', 'Desagregación', listas.desegregaciones, 'desegregaciones', 'indicadorId')}
                    isRequired
                  />
                  <Select {...selectProps('yearId', 'Año', listas.years, 'years', 'desegregacionId')} isRequired />
                </div>

                {cargando === 'filtro' && <p className="text-sm text-gray-600">Buscando el dato…</p>}
                {filtro && <FiltroPreview filtro={filtro} mostrarValor={tipo === 'rapidas'} />}

                {tipo === 'filtros' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {prioridadSelect}
                    {investigadorSelect}
                    {fechaInput}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <Textarea
                  label="Tu consulta"
                  variant="bordered"
                  placeholder="Ej.: Tasa de subocupación de mujeres jóvenes en El Alto, 2020-2024, con desagregación por nivel educativo."
                  minRows={5}
                  maxLength={MAX_TEXTO}
                  value={texto}
                  onValueChange={setTexto}
                  isRequired
                  description={`${texto.length}/${MAX_TEXTO} caracteres`}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Área temática (opcional)"
                    variant="bordered"
                    placeholder="Sin especificar"
                    isLoading={cargando === 'categorias'}
                    selectedKeys={categoriaCompleja ? [categoriaCompleja] : []}
                    onSelectionChange={(keys) => setCategoriaCompleja((Array.from(keys)[0] as string | undefined) ?? '')}
                  >
                    {listas.categorias.map((c) => (
                      <SelectItem key={String(c.id)}>{c.nombre}</SelectItem>
                    ))}
                  </Select>
                  {prioridadSelect}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {investigadorSelect}
                  {fechaInput}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-4 mt-6 sm:mt-8">
              <Button variant="bordered" className="w-full sm:w-auto" onPress={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior
              </Button>
              <Button color="primary" className="w-full sm:w-auto" isDisabled={!datosCompletos} onPress={() => setStep(3)}>
                Revisar <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {step === 3 && tipo && !resultado && (
        <Card>
          <CardBody className="p-4 sm:p-6 md:p-8 gap-4">
            <h2 className="text-xl sm:text-2xl font-bold">Paso 3: Revisa y envía</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-semibold text-gray-700">Tipo</dt>
                <dd>{TIPO_INFO[tipo].label}</dd>
              </div>
              {tipo !== 'rapidas' && (
                <>
                  <div>
                    <dt className="font-semibold text-gray-700">Investigador</dt>
                    <dd>
                      {investigadorId
                        ? (() => {
                            const i = investigadores.find((x) => String(x.id) === investigadorId)
                            return i ? `${i.nombre} ${i.apellido}` : `#${investigadorId}`
                          })()
                        : 'Asignación automática'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-700">Fecha límite</dt>
                    <dd>{endDate || 'Sin fecha límite'}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-700">Prioridad</dt>
                    <dd>
                      <PrioridadChip prioridad={prioridad} />
                    </dd>
                  </div>
                </>
              )}
              {tipo === 'complejas' && (
                <div>
                  <dt className="font-semibold text-gray-700">Área temática</dt>
                  <dd>{listas.categorias.find((c) => String(c.id) === categoriaCompleja)?.nombre ?? 'Sin especificar'}</dd>
                </div>
              )}
            </dl>
            {tipo === 'complejas' ? (
              <div>
                <p className="font-semibold text-gray-700 text-sm mb-1">Consulta</p>
                <p className="bg-gray-100 rounded-lg p-3 text-sm whitespace-pre-line">{texto}</p>
              </div>
            ) : (
              filtro && <FiltroPreview filtro={filtro} mostrarValor={tipo === 'rapidas'} />
            )}
            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-4 mt-2">
              <Button variant="bordered" className="w-full sm:w-auto" onPress={() => setStep(2)} isDisabled={enviando}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior
              </Button>
              <Button color="primary" className="w-full sm:w-auto" isLoading={enviando} onPress={enviar}>
                {tipo === 'rapidas' ? 'Obtener dato' : 'Enviar consulta'}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {resultado && (
        <Card className="border-2 border-success">
          <CardBody className="p-4 sm:p-6 md:p-8 gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-bold">
                Consulta <span className="font-mono">{codigoDe(resultado)}</span> creada
              </h2>
              <EstadoChip estado={resultado.estado} />
            </div>
            {filtro && (
              <div className="text-center py-4">
                <div className="text-4xl sm:text-5xl font-bold text-primary">
                  {formatNumero(filtro.valor)}
                  {filtro.unidad ? <span className="text-xl sm:text-2xl text-gray-600"> {filtro.unidad}</span> : null}
                </div>
                <p className="text-gray-600 mt-2">
                  {filtro.indicador} · {filtro.desagregacion} · {filtro.anio}
                </p>
              </div>
            )}
            {resultado.respuestas?.[0]?.detalle ? (
              <p className="bg-gray-100 rounded-lg p-3 text-sm">{resultado.respuestas[0].detalle}</p>
            ) : resultado.estado !== 'respondida' ? (
              <Alert color="warning" variant="flat" title="La respuesta se está procesando; la verás en el detalle de la consulta." />
            ) : null}
            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <Button variant="bordered" onPress={reiniciar}>
                Nueva consulta
              </Button>
              <Button color="primary" onPress={() => navigate(`/consultations/rapidas/${resultado.id}`)}>
                Ver detalle
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

function FiltroPreview({ filtro, mostrarValor }: { filtro: FiltroResuelto; mostrarValor: boolean }) {
  return (
    <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Dato seleccionado</p>
      <p className="font-semibold">
        {filtro.indicador} · {filtro.desagregacion} · {filtro.anio}
      </p>
      {mostrarValor ? (
        <p className="text-sm text-gray-700">
          Unidad: {filtro.unidad || '—'} · Al enviar obtendrás el valor al instante.
        </p>
      ) : (
        <p className="text-sm text-gray-700">Unidad: {filtro.unidad || '—'}</p>
      )}
      <p className="text-sm text-gray-700">
        Fuente:{' '}
        {filtro.fuenteUrl ? (
          <Link href={filtro.fuenteUrl} isExternal showAnchorIcon size="sm">
            {filtro.fuente}
          </Link>
        ) : (
          filtro.fuente
        )}
      </p>
      {filtro.ficha && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-gray-700">{filtro.ficha.titulo}</summary>
          {filtro.ficha.descripcion && <p className="mt-2 text-gray-700 whitespace-pre-line">{filtro.ficha.descripcion}</p>}
        </details>
      )}
    </div>
  )
}

function TipoIcono({ tipo }: { tipo: TipoConsulta }) {
  const Icon = TIPO_INFO[tipo].icon
  return (
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary" aria-hidden="true">
      <Icon className="h-7 w-7" strokeWidth={1.75} />
    </div>
  )
}
