import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert,
  Button,
  Card,
  CardBody,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Pagination,
  Select,
  SelectItem,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tabs,
  Textarea,
  useDisclosure,
} from '@heroui/react'
import { useSearchParams } from 'react-router-dom'
import Loading from '../components/Loading'
import ErrorAlert from '../components/ErrorAlert'
import ConsultasTable from '../components/ConsultasTable'
import AsistenteEstadoCard from '../components/AsistenteEstadoCard'
import { useAuth } from '../hooks/useAuth'
import { createInvestigador, deleteInvestigador, getInvestigadorDetalle, listUsuarios, updateInvestigador, updateUsuario } from '../services/admin'
import { getInvestigadores } from '../services/investigadores'
import { getCategorias } from '../services/catalogo'
import { listTodas } from '../services/consultas'
import type { Categoria, ConsultaConTipo, EstadoConsulta, InvestigadorPayload, InvestigadorPublico, Rol, TipoConsulta, Usuario } from '../types/api'
import { apiError } from '../api/client'
import { ESTADO_INFO, ESTADOS, formatFecha, ROL_LABEL, TIPO_INFO, TIPOS } from '../lib/consultas'
import { Pencil, Plus, Trash2 } from 'lucide-react'

const ROLES: Rol[] = ['usuario', 'investigador', 'admin']
const PAGE_SIZE = 10

// ---------------- Usuarios ----------------
function UsuariosTab() {
  const { user } = useAuth()
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [guardandoId, setGuardandoId] = useState<number | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    listUsuarios()
      .then((u) => activo && setUsuarios(u))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  const cambiarRol = async (u: Usuario, rol: Rol) => {
    if (rol === u.rol) return
    setGuardandoId(u.id)
    setError(null)
    setAviso(null)
    try {
      const actualizado = await updateUsuario(u.id, { rol })
      setUsuarios((prev) => prev.map((x) => (x.id === u.id ? { ...x, ...actualizado } : x)))
      setAviso(`Rol de ${u.nombres} ${u.apellidos} actualizado a ${ROL_LABEL[rol]}.`)
    } catch (e) {
      setError(apiError(e))
    } finally {
      setGuardandoId(null)
    }
  }

  const q = busqueda.trim().toLowerCase()
  const filtrados = q
    ? usuarios.filter((u) => `${u.nombres} ${u.apellidos} ${u.mail}`.toLowerCase().includes(q))
    : usuarios
  const paginas = Math.max(1, Math.ceil(filtrados.length / PAGE_SIZE))
  const actual = Math.min(page, paginas)
  const visibles = filtrados.slice((actual - 1) * PAGE_SIZE, actual * PAGE_SIZE)

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />
      {aviso && <Alert color="success" variant="flat" title={aviso} onClose={() => setAviso(null)} />}
      <Input
        type="search"
        aria-label="Buscar usuarios"
        placeholder="Buscar por nombre o correo…"
        variant="bordered"
        className="max-w-md"
        value={busqueda}
        onValueChange={(v) => {
          setBusqueda(v)
          setPage(1)
        }}
        isClearable
        onClear={() => setBusqueda('')}
      />
      <Card>
        <CardBody className="overflow-x-auto">
          {loading ? (
            <Loading />
          ) : (
            <Table
              aria-label="Usuarios"
              removeWrapper
              bottomContent={
                paginas > 1 ? (
                  <div className="flex justify-center">
                    <Pagination showControls color="primary" page={actual} total={paginas} onChange={setPage} />
                  </div>
                ) : undefined
              }
            >
              <TableHeader>
                <TableColumn>NOMBRE</TableColumn>
                <TableColumn className="hidden md:table-cell">CORREO</TableColumn>
                <TableColumn className="hidden lg:table-cell">REGISTRO</TableColumn>
                <TableColumn>ROL</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No hay usuarios.">
                {visibles.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="font-medium">
                        {u.nombres} {u.apellidos}
                      </div>
                      <div className="text-xs text-gray-500 md:hidden break-all">{u.mail}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{u.mail}</TableCell>
                    <TableCell className="hidden lg:table-cell">{formatFecha(u.createdAt)}</TableCell>
                    <TableCell>
                      <Select
                        aria-label={`Rol de ${u.nombres} ${u.apellidos}`}
                        size="sm"
                        variant="bordered"
                        className="min-w-36"
                        selectedKeys={[u.rol]}
                        disallowEmptySelection
                        isDisabled={u.id === user?.id || guardandoId === u.id}
                        isLoading={guardandoId === u.id}
                        onSelectionChange={(keys) => {
                          const r = Array.from(keys)[0] as Rol | undefined
                          if (r) void cambiarRol(u, r)
                        }}
                      >
                        {ROLES.map((r) => (
                          <SelectItem key={r}>{ROL_LABEL[r]}</SelectItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

// ---------------- Investigadores ----------------
interface InvForm {
  nombre: string
  apellido: string
  correo: string
  especialidad: string
  biografia: string
  linkedin: string
  usuarioId: string
  categoriaIds: string[]
}

const FORM_VACIO: InvForm = {
  nombre: '',
  apellido: '',
  correo: '',
  especialidad: '',
  biografia: '',
  linkedin: '',
  usuarioId: '',
  categoriaIds: [],
}

function InvestigadoresTab() {
  const [items, setItems] = useState<InvestigadorPublico[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  const formModal = useDisclosure()
  const deleteModal = useDisclosure()
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState<InvForm>(FORM_VACIO)
  const [cargandoForm, setCargandoForm] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [aEliminar, setAEliminar] = useState<InvestigadorPublico | null>(null)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    Promise.all([getInvestigadores(), listUsuarios(), getCategorias()])
      .then(([inv, us, cats]) => {
        if (!activo) return
        setItems(inv)
        setUsuarios(us)
        setCategorias(cats)
      })
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  const set = <K extends keyof InvForm>(k: K, v: InvForm[K]) => setForm((f) => ({ ...f, [k]: v }))

  const abrirNuevo = () => {
    setEditId(null)
    setForm(FORM_VACIO)
    setFormError(null)
    formModal.onOpen()
  }

  const abrirEditar = async (inv: InvestigadorPublico) => {
    setEditId(inv.id)
    setFormError(null)
    setForm({
      ...FORM_VACIO,
      nombre: inv.nombre,
      apellido: inv.apellido,
      especialidad: inv.especialidad ?? '',
      biografia: inv.biografia ?? '',
      linkedin: inv.linkedin ?? '',
      categoriaIds: inv.areas.map((a) => String(a.id)),
    })
    formModal.onOpen()
    setCargandoForm(true)
    try {
      const d = await getInvestigadorDetalle(inv.id)
      setForm({
        nombre: d.nombre,
        apellido: d.apellido,
        correo: d.correo ?? '',
        especialidad: d.especialidad ?? '',
        biografia: d.biografia ?? '',
        linkedin: d.linkedin ?? '',
        usuarioId: d.usuarioId ? String(d.usuarioId) : '',
        categoriaIds: (d.investigadorAreas ?? []).map((a) => String(a.categoriaId)),
      })
    } catch (e) {
      setFormError(apiError(e))
    } finally {
      setCargandoForm(false)
    }
  }

  const linkedinValido = !form.linkedin.trim() || /^https?:\/\/\S+\.\S+/.test(form.linkedin.trim())
  const correoValido = /^\S+@\S+\.\S+$/.test(form.correo.trim())
  const formValido = form.nombre.trim() !== '' && form.apellido.trim() !== '' && correoValido && linkedinValido

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (!formValido) return
    setGuardando(true)
    setFormError(null)
    const payload: InvestigadorPayload = {
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      correo: form.correo.trim(),
      especialidad: form.especialidad.trim() || undefined,
      biografia: form.biografia.trim() || undefined,
      linkedin: form.linkedin.trim() || undefined,
      usuarioId: form.usuarioId ? Number(form.usuarioId) : undefined,
      categoriaIds: form.categoriaIds.map(Number),
    }
    try {
      if (editId) {
        await updateInvestigador(editId, payload)
        setAviso('Investigador actualizado.')
      } else {
        await createInvestigador(payload)
        setAviso('Investigador creado.')
      }
      formModal.onClose()
      setReload((n) => n + 1)
    } catch (err) {
      setFormError(apiError(err))
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async () => {
    if (!aEliminar) return
    setGuardando(true)
    try {
      await deleteInvestigador(aEliminar.id)
      setAviso(`Investigador ${aEliminar.nombre} ${aEliminar.apellido} eliminado.`)
      deleteModal.onClose()
      setReload((n) => n + 1)
    } catch (e) {
      setError(apiError(e))
      deleteModal.onClose()
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />
      {aviso && <Alert color="success" variant="flat" title={aviso} onClose={() => setAviso(null)} />}
      <div className="flex justify-end">
        <Button color="primary" startContent={<Plus className="h-4 w-4" aria-hidden="true" />} onPress={abrirNuevo}>
          Nuevo investigador
        </Button>
      </div>
      <Card>
        <CardBody className="overflow-x-auto">
          {loading ? (
            <Loading />
          ) : (
            <Table aria-label="Investigadores" removeWrapper>
              <TableHeader>
                <TableColumn>NOMBRE</TableColumn>
                <TableColumn className="hidden md:table-cell">ESPECIALIDAD</TableColumn>
                <TableColumn className="hidden sm:table-cell">ÁREAS</TableColumn>
                <TableColumn>ACCIONES</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No hay investigadores registrados.">
                {items.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <span className="font-medium">
                        {inv.nombre} {inv.apellido}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{inv.especialidad || '—'}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {inv.areas.length === 0
                          ? '—'
                          : inv.areas.map((a) => (
                              <Chip key={a.id} size="sm" variant="flat" color="primary">
                                {a.nombre}
                              </Chip>
                            ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="light"
                          isIconOnly
                          aria-label={`Editar a ${inv.nombre} ${inv.apellido}`}
                          onPress={() => void abrirEditar(inv)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="light"
                          color="danger"
                          isIconOnly
                          aria-label={`Eliminar a ${inv.nombre} ${inv.apellido}`}
                          onPress={() => {
                            setAEliminar(inv)
                            deleteModal.onOpen()
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardBody>
      </Card>

      <Modal isOpen={formModal.isOpen} onOpenChange={formModal.onOpenChange} size="2xl" scrollBehavior="inside" placement="center">
        <ModalContent>
          {(onClose) => (
            <form onSubmit={guardar}>
              <ModalHeader>{editId ? 'Editar investigador' : 'Nuevo investigador'}</ModalHeader>
              <ModalBody className="gap-4">
                {formError && <Alert color="danger" variant="flat" title={formError} />}
                {cargandoForm && <p className="text-sm text-gray-600">Cargando datos completos…</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Nombre" variant="bordered" isRequired maxLength={50} value={form.nombre} onValueChange={(v) => set('nombre', v)} />
                  <Input label="Apellido" variant="bordered" isRequired maxLength={50} value={form.apellido} onValueChange={(v) => set('apellido', v)} />
                  <Input
                    type="email"
                    label="Correo"
                    variant="bordered"
                    isRequired
                    value={form.correo}
                    onValueChange={(v) => set('correo', v)}
                    isInvalid={form.correo.length > 0 && !correoValido}
                    errorMessage="Correo no válido"
                  />
                  <Input
                    label="Especialidad"
                    variant="bordered"
                    maxLength={150}
                    value={form.especialidad}
                    onValueChange={(v) => set('especialidad', v)}
                  />
                </div>
                <Input
                  type="url"
                  label="LinkedIn"
                  placeholder="https://www.linkedin.com/in/…"
                  variant="bordered"
                  value={form.linkedin}
                  onValueChange={(v) => set('linkedin', v)}
                  isInvalid={!linkedinValido}
                  errorMessage="Debe ser una URL completa (https://…)"
                />
                <Textarea label="Biografía" variant="bordered" minRows={3} value={form.biografia} onValueChange={(v) => set('biografia', v)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Cuenta de usuario"
                    variant="bordered"
                    placeholder="Sin cuenta vinculada"
                    description="La cuenta pasa a tener rol investigador."
                    selectedKeys={form.usuarioId ? [form.usuarioId] : []}
                    onSelectionChange={(keys) => set('usuarioId', (Array.from(keys)[0] as string | undefined) ?? '')}
                  >
                    {usuarios.map((u) => (
                      <SelectItem key={String(u.id)} textValue={`${u.nombres} ${u.apellidos} (${u.mail})`}>
                        {u.nombres} {u.apellidos} <span className="text-gray-500">({u.mail})</span>
                      </SelectItem>
                    ))}
                  </Select>
                  <Select
                    label="Áreas (categorías)"
                    variant="bordered"
                    selectionMode="multiple"
                    // Escape solo cierra la lista; por defecto también borraba las áreas elegidas.
                    listboxProps={{ escapeKeyBehavior: 'none' }}
                    placeholder="Seleccionar áreas…"
                    selectedKeys={form.categoriaIds}
                    onSelectionChange={(keys) => set('categoriaIds', keys === 'all' ? categorias.map((c) => String(c.id)) : Array.from(keys).map(String))}
                  >
                    {categorias.map((c) => (
                      <SelectItem key={String(c.id)}>{c.categoria}</SelectItem>
                    ))}
                  </Select>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Cancelar
                </Button>
                <Button type="submit" color="primary" isLoading={guardando} isDisabled={!formValido || cargandoForm}>
                  {editId ? 'Guardar cambios' : 'Crear investigador'}
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      <Modal isOpen={deleteModal.isOpen} onOpenChange={deleteModal.onOpenChange} placement="center">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>¿Eliminar investigador?</ModalHeader>
              <ModalBody>
                <p>
                  Se eliminará a <strong>{aEliminar?.nombre} {aEliminar?.apellido}</strong>. Sus consultas quedarán sin investigador asignado
                  según las reglas del servidor.
                </p>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Volver
                </Button>
                <Button color="danger" isLoading={guardando} onPress={eliminar}>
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

// ---------------- Consultas ----------------
function ConsultasTab() {
  const [items, setItems] = useState<ConsultaConTipo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [estado, setEstado] = useState<EstadoConsulta | ''>('')
  const [tipo, setTipo] = useState<TipoConsulta | ''>('')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)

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

  const filtradas = useMemo(() => (tipo ? items.filter((i) => i.tipo === tipo) : items), [items, tipo])
  const paginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE))
  const actual = Math.min(page, paginas)

  return (
    <div className="space-y-4">
      <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
        <Select
          aria-label="Filtrar por tipo"
          placeholder="Todos los tipos"
          variant="bordered"
          selectedKeys={tipo ? [tipo] : []}
          onSelectionChange={(k) => {
            setTipo((Array.from(k)[0] as TipoConsulta | undefined) ?? '')
            setPage(1)
          }}
        >
          {TIPOS.map((t) => (
            <SelectItem key={t}>{TIPO_INFO[t].label}</SelectItem>
          ))}
        </Select>
        <Select
          aria-label="Filtrar por estado"
          placeholder="Todos los estados"
          variant="bordered"
          selectedKeys={estado ? [estado] : []}
          onSelectionChange={(k) => {
            setEstado((Array.from(k)[0] as EstadoConsulta | undefined) ?? '')
            setPage(1)
          }}
        >
          {ESTADOS.map((e) => (
            <SelectItem key={e}>{ESTADO_INFO[e].label}</SelectItem>
          ))}
        </Select>
      </div>
      <Card>
        <CardBody className="overflow-x-auto">
          {loading ? (
            <Loading />
          ) : (
            <ConsultasTable
              ariaLabel="Todas las consultas"
              items={filtradas.slice((actual - 1) * PAGE_SIZE, actual * PAGE_SIZE)}
              showSolicitante
              showInvestigador
              bottomContent={
                paginas > 1 ? (
                  <div className="flex justify-center">
                    <Pagination showControls color="primary" page={actual} total={paginas} onChange={setPage} />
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

type AdminTab = 'usuarios' | 'investigadores' | 'consultas' | 'asistente'

export default function AdminPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab')
  const tab: AdminTab = raw === 'investigadores' || raw === 'consultas' || raw === 'asistente' ? raw : 'usuarios'

  return (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold">Administración</h1>
      <Tabs
        aria-label="Secciones de administración"
        color="primary"
        variant="underlined"
        selectedKey={tab}
        onSelectionChange={(k) => setParams({ tab: String(k) }, { replace: true })}
        classNames={{ panel: 'px-0' }}
      >
        <Tab key="usuarios" title="Usuarios">
          <UsuariosTab />
        </Tab>
        <Tab key="investigadores" title="Investigadores">
          <InvestigadoresTab />
        </Tab>
        <Tab key="consultas" title="Consultas">
          <ConsultasTab />
        </Tab>
        <Tab key="asistente" title="Asistente IA">
          <AsistenteEstadoCard />
        </Tab>
      </Tabs>
    </div>
  )
}
