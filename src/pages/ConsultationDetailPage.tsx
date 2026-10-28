import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  Alert,
  Button,
  Card,
  CardBody,
  Divider,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Textarea,
  useDisclosure,
} from '@heroui/react'
import { useNavigate, useParams } from 'react-router-dom'
import EstadoChip from '../components/EstadoChip'
import TipoConsultaChip from '../components/TipoConsultaChip'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import { useAuth } from '../hooks/useAuth'
import {
  addColaborador,
  addRespuesta,
  cancelarConsulta,
  deleteConsulta,
  getColaboradores,
  getConsulta,
  removeColaborador,
  updateConsulta,
} from '../services/consultas'
import { getCategorias } from '../services/catalogo'
import { getInvestigadores } from '../services/investigadores'
import type {
  Categoria,
  Colaborador,
  Consulta,
  ConsultaCompleja,
  EstadoConsulta,
  InvestigadorPublico,
  Prioridad,
  UpdateConsultaPayload,
} from '../types/api'
import PrioridadChip from '../components/PrioridadChip'
import VencidaChip from '../components/VencidaChip'
import EquipoCard from '../components/EquipoCard'
import MensajesCard from '../components/MensajesCard'
import HistorialCard from '../components/HistorialCard'
import {
  ABIERTAS,
  codigoDe,
  ESTADO_INFO,
  ESTADOS,
  filtroDe,
  formatBs,
  formatFecha,
  formatNumero,
  investigadorDe,
  investigadorIdDe,
  isTicket,
  isTipoConsulta,
  nombreInvestigador,
  PRIORIDAD_INFO,
  PRIORIDADES,
  ticketDe,
  TIPO_INFO,
  tituloConsulta,
} from '../lib/consultas'
import { apiError } from '../api/client'
import { ArrowLeft, Clock, FileQuestion } from 'lucide-react'

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-gray-700 text-sm mb-1">{label}</dt>
      <dd className="text-sm">{children || '—'}</dd>
    </div>
  )
}

export default function ConsultationDetailPage() {
  const navigate = useNavigate()
  const { tipo: tipoParam, id: idParam } = useParams()
  const { user } = useAuth()
  const tipo = isTipoConsulta(tipoParam) ? tipoParam : null
  const id = Number(idParam)

  const [consulta, setConsulta] = useState<Consulta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [investigadores, setInvestigadores] = useState<InvestigadorPublico[]>([])
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])

  // Formulario de gestión
  const [nuevoEstado, setNuevoEstado] = useState<EstadoConsulta | ''>('')
  const [nuevaFecha, setNuevaFecha] = useState('')
  const [nuevoInvestigador, setNuevoInvestigador] = useState('')
  const [nuevaPrioridad, setNuevaPrioridad] = useState<Prioridad | ''>('')
  const [nuevoCompromiso, setNuevoCompromiso] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [gestionError, setGestionError] = useState<string | null>(null)

  // Formulario de respuesta
  const [costo, setCosto] = useState('0')
  const [documento, setDocumento] = useState('')
  const [detalle, setDetalle] = useState('')
  const [respondiendo, setRespondiendo] = useState(false)
  const [respuestaError, setRespuestaError] = useState<string | null>(null)

  const [accionando, setAccionando] = useState(false)
  const cancelModal = useDisclosure()
  const deleteModal = useDisclosure()

  useEffect(() => {
    if (!tipo || !Number.isInteger(id) || id <= 0) {
      setLoading(false)
      return
    }
    let activo = true
    setLoading(true)
    setError(null)
    getConsulta(tipo, id)
      .then((c) => {
        if (!activo) return
        setConsulta(c)
        setNuevoEstado(c.estado)
        setNuevaFecha(c.endDate ?? '')
        setNuevoInvestigador(String(investigadorIdDe(tipo, c) ?? ''))
        const t = ticketDe(tipo, c)
        setNuevaPrioridad(t?.prioridad ?? '')
        setNuevoCompromiso(t?.fechaCompromiso ?? '')
      })
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [tipo, id, reload])

  useEffect(() => {
    if (tipo !== 'complejas') return
    let activo = true
    getCategorias()
      .then((c) => activo && setCategorias(c))
      .catch(() => undefined)
    return () => {
      activo = false
    }
  }, [tipo])

  // Equipo (responsable + colaboradores): solo en consultas con filtro y complejas.
  useEffect(() => {
    if (!tipo || !isTicket(tipo) || !Number.isInteger(id) || id <= 0) return
    let activo = true
    getColaboradores(tipo, id)
      .then((c) => activo && setColaboradores(c))
      .catch(() => activo && setColaboradores([]))
    return () => {
      activo = false
    }
  }, [tipo, id, reload])

  const esAdmin = user?.rol === 'admin'
  const esInvestigador = user?.rol === 'investigador'
  useEffect(() => {
    if ((!esAdmin && !esInvestigador) || tipo === 'rapidas') return
    let activo = true
    getInvestigadores()
      .then((d) => activo && setInvestigadores(d))
      .catch(() => undefined)
    return () => {
      activo = false
    }
  }, [esAdmin, esInvestigador, tipo])

  if (!tipo || !Number.isInteger(id) || id <= 0) {
    return (
      <Card>
        <CardBody>
          <EmptyState icon={FileQuestion} title="Consulta no encontrada" description="La dirección de la consulta no es válida." />
        </CardBody>
      </Card>
    )
  }

  const volver = (
    <Button variant="bordered" size="sm" onPress={() => navigate('/consultations')}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver a consultas
    </Button>
  )

  if (loading) return <Loading label="Cargando consulta…" />
  if (error || !consulta) {
    return (
      <div className="space-y-4">
        {volver}
        <ErrorAlert message={error ?? 'No se encontró la consulta.'} onRetry={() => setReload((n) => n + 1)} />
      </div>
    )
  }

  const filtro = filtroDe(tipo, consulta)
  const investigador = investigadorDe(tipo, consulta)
  const investigadorId = investigadorIdDe(tipo, consulta)
  const esDueno = user?.id === consulta.usuarioId
  const miInvestigadorId = user?.investigadorId ?? null
  const esResponsable = isTicket(tipo) && miInvestigadorId != null && miInvestigadorId === investigadorId
  const esColaborador = isTicket(tipo) && miInvestigadorId != null && colaboradores.some((c) => c.id === miInvestigadorId)
  // Gestiona el equipo de la consulta (responsable o colaboradores) o un administrador.
  const puedeGestionar = esAdmin || esResponsable || esColaborador
  const puedeEditarEquipo = esAdmin || esResponsable
  const ticket = ticketDe(tipo, consulta)
  const codigo = codigoDe(consulta)
  const abierta = ABIERTAS.includes(consulta.estado)
  const respuestas = consulta.respuestas ?? []
  const compleja = tipo === 'complejas' ? (consulta as ConsultaCompleja) : null
  const categoriaCompleja = compleja?.categoriaId
    ? (compleja.categoria?.categoria ?? categorias.find((c) => c.id === compleja.categoriaId)?.categoria ?? `#${compleja.categoriaId}`)
    : null
  // El valor del dato se muestra en las rápidas y a quien gestiona la consulta.
  const mostrarValor = tipo === 'rapidas' || puedeGestionar

  const cancelar = async () => {
    setAccionando(true)
    try {
      const c = await cancelarConsulta(tipo, consulta.id)
      setConsulta({ ...consulta, ...c, respuestas: c.respuestas ?? consulta.respuestas })
      setAviso('La consulta fue cancelada.')
      cancelModal.onClose()
      setReload((n) => n + 1)
    } catch (e) {
      setAviso(null)
      setError(apiError(e))
      cancelModal.onClose()
    } finally {
      setAccionando(false)
    }
  }

  const eliminar = async () => {
    setAccionando(true)
    try {
      await deleteConsulta(tipo, consulta.id)
      deleteModal.onClose()
      navigate('/consultations', { replace: true })
    } catch (e) {
      setError(apiError(e))
      deleteModal.onClose()
    } finally {
      setAccionando(false)
    }
  }

  const guardarGestion = async (e: FormEvent) => {
    e.preventDefault()
    setGestionError(null)
    const payload: UpdateConsultaPayload = {}
    if (nuevoEstado && nuevoEstado !== consulta.estado) payload.estado = nuevoEstado
    if (nuevaFecha && nuevaFecha !== consulta.endDate) payload.endDate = nuevaFecha
    if (ticket && nuevaPrioridad && nuevaPrioridad !== ticket.prioridad) payload.prioridad = nuevaPrioridad
    if (ticket && nuevoCompromiso && nuevoCompromiso !== (ticket.fechaCompromiso ?? '')) payload.fechaCompromiso = nuevoCompromiso
    if (esAdmin && tipo !== 'rapidas' && nuevoInvestigador && Number(nuevoInvestigador) !== investigadorId) {
      payload.investigadorId = Number(nuevoInvestigador)
    }
    if (Object.keys(payload).length === 0) {
      setGestionError('No hay cambios para guardar.')
      return
    }
    setGuardando(true)
    try {
      await updateConsulta(tipo, consulta.id, payload)
      setAviso('Cambios guardados.')
      setReload((n) => n + 1)
    } catch (err) {
      setGestionError(apiError(err))
    } finally {
      setGuardando(false)
    }
  }

  const agregarColaborador = async (invId: number) => {
    if (!isTicket(tipo)) return
    try {
      setColaboradores(await addColaborador(tipo, consulta.id, invId))
      setAviso('Colaborador agregado al equipo.')
      setReload((n) => n + 1)
    } catch (e) {
      throw new Error(apiError(e))
    }
  }

  const quitarColaborador = async (invId: number) => {
    if (!isTicket(tipo)) return
    try {
      await removeColaborador(tipo, consulta.id, invId)
      setColaboradores((prev) => prev.filter((c) => c.id !== invId))
      setAviso('Colaborador quitado del equipo.')
      setReload((n) => n + 1)
    } catch (e) {
      throw new Error(apiError(e))
    }
  }

  const costoNum = Number(costo)
  const costoValido = costo.trim() !== '' && Number.isFinite(costoNum) && costoNum >= 0 && /^\d+(\.\d{1,2})?$/.test(costo.trim())
  const documentoValido = !documento.trim() || /^https?:\/\/\S+\.\S+/.test(documento.trim())

  const responder = async (e: FormEvent) => {
    e.preventDefault()
    if (!costoValido || !documentoValido) return
    setRespuestaError(null)
    setRespondiendo(true)
    try {
      await addRespuesta(tipo, consulta.id, {
        costo: costoNum,
        documento: documento.trim() || undefined,
        detalle: detalle.trim() || undefined,
      })
      setCosto('0')
      setDocumento('')
      setDetalle('')
      setAviso('Respuesta registrada. La consulta quedó como respondida.')
      setReload((n) => n + 1)
    } catch (err) {
      setRespuestaError(apiError(err))
    } finally {
      setRespondiendo(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {volver}
      {aviso && <Alert color="success" variant="flat" title={aviso} onClose={() => setAviso(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
          <Card>
            <CardBody className="gap-3 sm:gap-4 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Consulta #{consulta.id}</p>
                  <h1 className="text-2xl sm:text-3xl font-bold mb-2 font-mono tracking-tight">{codigo}</h1>
                  <div className="flex flex-wrap gap-2">
                    <TipoConsultaChip tipo={tipo} long />
                    {ticket?.prioridad && <PrioridadChip prioridad={ticket.prioridad} long />}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <EstadoChip estado={consulta.estado} size="md" />
                  {ticket?.vencida && <VencidaChip size="md" />}
                </div>
              </div>
              {compleja ? (
                <p className="text-gray-700 whitespace-pre-line">{compleja.consulta}</p>
              ) : (
                <h2 className="text-lg sm:text-xl font-semibold">{tituloConsulta(tipo, consulta)}</h2>
              )}
              {esDueno && abierta && (
                <div>
                  <Button color="danger" variant="flat" size="sm" onPress={cancelModal.onOpen}>
                    Cancelar consulta
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>

          {filtro && (
            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-4">Dato solicitado</h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Dato label="Categoría">{filtro.categoria?.categoria}</Dato>
                  <Dato label="Tema">{filtro.tema?.tema}</Dato>
                  <Dato label="Indicador">{filtro.indicador?.indicador}</Dato>
                  <Dato label="Desagregación">
                    {filtro.desegregacion
                      ? `${filtro.desegregacion.tipoDesegregacion?.tipoDesg ? `${filtro.desegregacion.tipoDesegregacion.tipoDesg}: ` : ''}${filtro.desegregacion.desagregacion}`
                      : null}
                  </Dato>
                  <Dato label="Año">{filtro.year?.year}</Dato>
                  <Dato label="Unidad">{filtro.indicador?.unidad}</Dato>
                  <Dato label="Fuente">
                    {filtro.fuente ? (
                      filtro.fuente.url ? (
                        <Link href={filtro.fuente.url} isExternal showAnchorIcon size="sm">
                          {filtro.fuente.nombreCompleto || filtro.fuente.fuente}
                        </Link>
                      ) : (
                        filtro.fuente.nombreCompleto || filtro.fuente.fuente
                      )
                    ) : null}
                  </Dato>
                  {mostrarValor && (
                    <Dato label="Valor">
                      <span className="text-lg font-bold text-primary">
                        {formatNumero(filtro.valor)}
                        {filtro.indicador?.unidad ? ` ${filtro.indicador.unidad}` : ''}
                      </span>
                    </Dato>
                  )}
                </dl>
                {filtro.fichaMetodologica && (
                  <>
                    <Divider className="my-4" />
                    <details className="text-sm">
                      <summary className="cursor-pointer font-semibold text-gray-700">
                        {filtro.fichaMetodologica.titulo || 'Ficha metodológica'}
                      </summary>
                      <div className="mt-2 space-y-2 text-gray-700 whitespace-pre-line">
                        {filtro.fichaMetodologica.descripcion && <p>{filtro.fichaMetodologica.descripcion}</p>}
                        {filtro.fichaMetodologica.metodologia && <p>{filtro.fichaMetodologica.metodologia}</p>}
                      </div>
                    </details>
                  </>
                )}
              </CardBody>
            </Card>
          )}

          <Card>
            <CardBody className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold mb-4">Respuestas</h3>
              {respuestas.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="Aún no hay respuestas"
                  description={abierta ? 'Te avisaremos cuando el investigador responda.' : undefined}
                />
              ) : (
                <ul className="space-y-3">
                  {respuestas.map((r) => (
                    <li key={r.id} className="bg-gray-100 p-3 sm:p-4 rounded-lg space-y-2">
                      <div className="flex flex-wrap justify-between gap-2 text-sm">
                        <span className="font-semibold">Respuesta #{r.id}</span>
                        <span className="text-gray-600">
                          {r.createdAt ? `${formatFecha(r.createdAt)} · ` : ''}Costo: {formatBs(r.costo)}
                        </span>
                      </div>
                      {r.detalle && <p className="text-gray-700 text-sm whitespace-pre-line">{r.detalle}</p>}
                      {r.documento && (
                        <Link href={r.documento} isExternal showAnchorIcon size="sm">
                          Ver documento
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          {isTicket(tipo) && user && (
            <MensajesCard key={`${tipo}-${consulta.id}`} tipo={tipo} consultaId={consulta.id} user={user} soloLectura={consulta.estado === 'cancelada'} />
          )}

          {puedeGestionar && consulta.estado !== 'cancelada' && (
            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-4">Registrar respuesta</h3>
                <form onSubmit={responder} className="space-y-4">
                  {respuestaError && <Alert color="danger" variant="flat" title={respuestaError} />}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      type="number"
                      label="Costo (Bs.)"
                      variant="bordered"
                      min={0}
                      step="0.01"
                      value={costo}
                      onValueChange={setCosto}
                      isRequired
                      isInvalid={!costoValido}
                      errorMessage="Ingresa un monto ≥ 0 con hasta 2 decimales"
                    />
                    <Input
                      type="url"
                      label="Documento (URL, opcional)"
                      placeholder="https://…"
                      variant="bordered"
                      value={documento}
                      onValueChange={setDocumento}
                      isInvalid={!documentoValido}
                      errorMessage="Debe ser una URL completa (con http:// o https://)"
                    />
                  </div>
                  <Textarea
                    label="Detalle (opcional)"
                    variant="bordered"
                    minRows={3}
                    maxLength={5000}
                    value={detalle}
                    onValueChange={setDetalle}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" color="primary" isLoading={respondiendo} isDisabled={!costoValido || !documentoValido}>
                      Enviar respuesta
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          )}
        </div>

        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardBody className="p-4 sm:p-6">
              <h3 className="text-lg font-bold mb-4">Información</h3>
              <dl className="space-y-3">
                <Dato label="Código">
                  <span className="font-mono">{codigo}</span>
                </Dato>
                <Dato label="Tipo">{TIPO_INFO[tipo].label}</Dato>
                <Dato label="Estado">{ESTADO_INFO[consulta.estado]?.label ?? consulta.estado}</Dato>
                <Dato label="Creada">{formatFecha(consulta.createdAt)}</Dato>
                <Dato label="Inicio">{formatFecha(consulta.startDate)}</Dato>
                <Dato label={abierta ? 'Fecha límite' : 'Fecha de cierre'}>{formatFecha(consulta.endDate)}</Dato>
                {consulta.usuario ? (
                  <Dato label="Solicitante">
                    {consulta.usuario.nombres} {consulta.usuario.apellidos}
                    <br />
                    <span className="text-gray-500">{consulta.usuario.mail}</span>
                  </Dato>
                ) : (
                  !esDueno && <Dato label="Solicitante">{`Usuario #${consulta.usuarioId}`}</Dato>
                )}
                {tipo !== 'rapidas' && <Dato label="Investigador">{nombreInvestigador(investigador)}</Dato>}
                {ticket && <Dato label="Prioridad">{ticket.prioridad ? PRIORIDAD_INFO[ticket.prioridad].label : 'Media'}</Dato>}
                {ticket && (
                  <Dato label="Fecha comprometida">
                    {ticket.fechaCompromiso ? (
                      <span className={ticket.vencida ? 'text-danger font-semibold' : undefined}>
                        {formatFecha(ticket.fechaCompromiso)}
                        {ticket.vencida ? ' (vencida)' : ''}
                      </span>
                    ) : (
                      'Sin definir'
                    )}
                  </Dato>
                )}
                {compleja && <Dato label="Área temática">{categoriaCompleja ?? 'Sin especificar'}</Dato>}
              </dl>
            </CardBody>
          </Card>

          {isTicket(tipo) && (
            <EquipoCard
              responsable={investigador}
              responsableId={investigadorId}
              colaboradores={colaboradores}
              puedeEditar={puedeEditarEquipo}
              investigadores={investigadores}
              onAgregar={agregarColaborador}
              onQuitar={quitarColaborador}
            />
          )}

          {puedeGestionar && (
            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg font-bold mb-4">Gestionar consulta</h3>
                <form onSubmit={guardarGestion} className="space-y-4">
                  {gestionError && <Alert color="danger" variant="flat" title={gestionError} />}
                  <Select
                    label="Estado"
                    variant="bordered"
                    selectedKeys={nuevoEstado ? [nuevoEstado] : []}
                    disallowEmptySelection
                    onSelectionChange={(keys) => setNuevoEstado((Array.from(keys)[0] as EstadoConsulta | undefined) ?? '')}
                  >
                    {ESTADOS.map((e) => (
                      <SelectItem key={e}>{ESTADO_INFO[e].label}</SelectItem>
                    ))}
                  </Select>
                  {ticket && (
                    <Select
                      label="Prioridad"
                      variant="bordered"
                      selectedKeys={nuevaPrioridad ? [nuevaPrioridad] : []}
                      disallowEmptySelection
                      onSelectionChange={(keys) => setNuevaPrioridad((Array.from(keys)[0] as Prioridad | undefined) ?? '')}
                    >
                      {PRIORIDADES.map((p) => (
                        <SelectItem key={p}>{PRIORIDAD_INFO[p].label}</SelectItem>
                      ))}
                    </Select>
                  )}
                  {ticket && (
                    <Input
                      type="date"
                      label="Fecha comprometida"
                      placeholder=" "
                      variant="bordered"
                      description="Plazo interno del equipo; al pasar sin respuesta la consulta queda vencida."
                      value={nuevoCompromiso}
                      onValueChange={setNuevoCompromiso}
                    />
                  )}
                  <Input
                    type="date"
                    label="Fecha límite"
                    placeholder=" "
                    variant="bordered"
                    value={nuevaFecha}
                    onValueChange={setNuevaFecha}
                  />
                  {esAdmin && tipo !== 'rapidas' && (
                    <Select
                      label="Reasignar investigador"
                      variant="bordered"
                      placeholder="Seleccionar investigador…"
                      selectedKeys={nuevoInvestigador ? [nuevoInvestigador] : []}
                      onSelectionChange={(keys) => setNuevoInvestigador((Array.from(keys)[0] as string | undefined) ?? '')}
                    >
                      {investigadores.map((i) => (
                        <SelectItem key={String(i.id)} textValue={`${i.nombre} ${i.apellido}`}>
                          {i.nombre} {i.apellido}
                          {i.especialidad ? <span className="text-gray-500"> · {i.especialidad}</span> : null}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                  <Button type="submit" color="primary" className="w-full" isLoading={guardando}>
                    Guardar cambios
                  </Button>
                </form>
                {esAdmin && (
                  <>
                    <Divider className="my-4" />
                    <Button color="danger" variant="light" className="w-full" onPress={deleteModal.onOpen}>
                      Eliminar consulta
                    </Button>
                  </>
                )}
              </CardBody>
            </Card>
          )}

          <HistorialCard tipo={tipo} consultaId={consulta.id} refreshKey={reload} />
        </div>
      </div>

      <Modal isOpen={cancelModal.isOpen} onOpenChange={cancelModal.onOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>¿Cancelar la consulta {codigo}?</ModalHeader>
              <ModalBody>
                <p>La consulta dejará de atenderse. Esta acción no se puede deshacer.</p>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Volver
                </Button>
                <Button color="danger" isLoading={accionando} onPress={cancelar}>
                  Sí, cancelar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={deleteModal.isOpen} onOpenChange={deleteModal.onOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>¿Eliminar la consulta {codigo}?</ModalHeader>
              <ModalBody>
                <p>La consulta se eliminará de la plataforma.</p>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Volver
                </Button>
                <Button color="danger" isLoading={accionando} onPress={eliminar}>
                  Eliminar
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  )
}
