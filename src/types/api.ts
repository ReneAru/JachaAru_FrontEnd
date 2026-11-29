// Tipos del contrato de la API Jacha Aru (NestJS, prefijo /api).

export type Rol = 'usuario' | 'investigador' | 'admin'
export type EstadoConsulta = 'pendiente' | 'en_proceso' | 'respondida' | 'cancelada'
export type TipoConsulta = 'rapidas' | 'filtros' | 'complejas'
/** Tipos de consulta que funcionan como ticket (prioridad, equipo y conversación). */
export type TipoTicket = 'filtros' | 'complejas'
export type Prioridad = 'baja' | 'media' | 'alta' | 'urgente'

export interface ApiErrorBody {
  statusCode: number
  message: string | string[]
  path?: string
  timestamp?: string
}

// ---------- Auth / usuarios ----------
export interface AuthUser {
  id: number
  nombres: string
  apellidos: string
  mail: string
  rol: Rol
  investigadorId: number | null
}

export interface AuthResponse {
  user: AuthUser
  access_token: string
}

export interface RegisterPayload {
  nombres: string
  apellidos: string
  mail: string
  pass: string
}

export interface LoginPayload {
  mail: string
  pass: string
}

export interface Usuario {
  id: number
  nombres: string
  apellidos: string
  mail: string
  rol: Rol
  telegramId: string | null
  investigadorId?: number | null
  createdAt: string
  updatedAt: string
}

export interface UpdateMePayload {
  nombres?: string
  apellidos?: string
  mail?: string
}

export interface AdminUpdateUsuarioPayload extends UpdateMePayload {
  rol?: Rol
}

export interface ChangePasswordPayload {
  actual: string
  nueva: string
}

export interface TelegramEstado {
  habilitado: boolean
  bot: string | null
  vinculado: boolean
  enlace: string | null
  /** Si el servidor tiene configurada la cuenta SMTP para enviar correos. */
  correoHabilitado?: boolean
}

// ---------- Catálogo ----------
export interface CatalogoResumen {
  categorias: number
  temas: number
  indicadores: number
  valores: number
  fuentes: number
  investigadores: number
  desde: number
  hasta: number
}

export interface DesegregacionResumen {
  id: number
  nombre: string
  tipo: string
}

export interface IndicadorCatalogo {
  id: number
  nombre: string
  unidad: string | null
  descripcion: string | null
  codigo: string | null
  categoria: string
  categoriaId: number
  tema: string
  temaId: number
  fuentes: string
  desde: number | null
  hasta: number | null
  valores: number
  desegregaciones: DesegregacionResumen[]
}

export interface Opcion {
  id: number
  nombre: string
}

export interface FiltroResuelto {
  id: number
  valor: number
  unidad: string | null
  indicador: string
  desagregacion: string
  anio: number
  fuente: string
  fuenteUrl: string | null
  ficha: { titulo: string; descripcion: string | null } | null
}

export interface OpcionesCatalogo {
  categorias: Opcion[]
  temas: Opcion[]
  indicadores: Opcion[]
  tiposDesegregacion: Opcion[]
  desegregaciones: Opcion[]
  years: Opcion[]
  fuentes: Opcion[]
  filtros: FiltroResuelto[]
}

export interface OpcionesQuery {
  categoriaId?: number
  temaId?: number
  indicadorId?: number
  tipoDesegregacionId?: number
  desegregacionId?: number
  yearId?: number
}

export interface PuntoSerie {
  filtroId: number
  anio: number
  valor: number
  fuente: string
}

export interface Serie {
  indicador: { id: number; nombre: string; unidad: string | null; descripcion: string | null }
  puntos: PuntoSerie[]
}

export interface Categoria {
  id: number
  categoria: string
}

// ---------- Investigadores ----------
export interface InvestigadorPublico {
  id: number
  nombre: string
  apellido: string
  especialidad: string | null
  biografia: string | null
  linkedin: string | null
  areas: Opcion[]
}

export interface InvestigadorDetalle {
  id: number
  nombre: string
  apellido: string
  correo: string
  especialidad: string | null
  biografia: string | null
  linkedin: string | null
  usuarioId: number | null
  telegramId: string | null
  investigadorAreas: { id: number; categoriaId: number; categoria?: Categoria }[]
}

export interface InvestigadorPayload {
  nombre: string
  apellido: string
  correo: string
  especialidad?: string
  biografia?: string
  linkedin?: string
  usuarioId?: number
  categoriaIds?: number[]
}

// ---------- Consultas ----------
export interface FiltroDetalle {
  id: number
  valor: number
  categoria?: { id: number; categoria: string }
  tema?: { id: number; tema: string }
  indicador?: { id: number; indicador: string; unidad: string | null; codigo?: string | null }
  desegregacion?: {
    id: number
    desagregacion: string
    tipoDesegregacion?: { id: number; tipoDesg: string }
  }
  year?: { id: number; year: number }
  fuente?: { id: number; fuente: string; nombreCompleto: string | null; url: string | null }
  fichaMetodologica?: { id: number; titulo: string; descripcion?: string | null; metodologia?: string | null } | null
}

export interface Respuesta {
  id: number
  costo: string
  documento: string | null
  detalle: string | null
  createdAt?: string
}

export interface PersonaRef {
  nombres: string
  apellidos: string
  mail: string
}

export interface InvestigadorRef {
  id?: number
  nombre: string
  apellido: string
}

export interface ConsultaBase {
  id: number
  /** Código de ticket, p. ej. JA-2026-0042 (puede faltar en registros antiguos). */
  codigo?: string | null
  usuarioId: number
  estado: EstadoConsulta
  startDate: string | null
  endDate: string | null
  createdAt: string
  respuestas?: Respuesta[]
  usuario?: PersonaRef
}

export interface ConsultaRapida extends ConsultaBase {
  filtroId: number
  filtro: FiltroDetalle
}

export interface TicketCampos {
  prioridad?: Prioridad
  fechaCompromiso?: string | null
  vencida?: boolean
}

export interface ConsultaFiltro extends ConsultaBase, TicketCampos {
  filtroId: number
  filtro: FiltroDetalle
  investigadorId: number | null
  investigador: InvestigadorRef | null
}

export interface ConsultaCompleja extends ConsultaBase, TicketCampos {
  consulta: string
  categoriaId: number | null
  categoria?: { id: number; categoria: string } | null
  investigadorId: number | null
  investigador: InvestigadorRef | null
}

export type Consulta = ConsultaRapida | ConsultaFiltro | ConsultaCompleja

/** Consulta etiquetada con su tipo, útil para listas combinadas. */
export interface ConsultaConTipo {
  tipo: TipoConsulta
  consulta: Consulta
}

export type ConteoEstados = Record<EstadoConsulta, number>
export type ConteoResumen = ConteoEstados & { vencidas?: number }
export type ResumenConsultas = Record<TipoConsulta, ConteoResumen>

export interface CreateRapidaPayload {
  filtroId: number
}

export interface CreateFiltroPayload {
  filtroId: number
  investigadorId?: number
  endDate?: string
  prioridad?: Prioridad
}

export interface CreateComplejaPayload {
  consulta: string
  categoriaId?: number
  investigadorId?: number
  endDate?: string
  prioridad?: Prioridad
}

export interface UpdateConsultaPayload {
  estado?: EstadoConsulta
  endDate?: string
  investigadorId?: number
  prioridad?: Prioridad
  fechaCompromiso?: string
}

export interface CreateRespuestaPayload {
  costo: number
  documento?: string
  detalle?: string
}

// ---------- Tickets ----------
export interface Mensaje {
  id: number
  texto: string
  createdAt: string
  autorId: number
  autor?: { id: number; nombres: string; apellidos: string; rol: Rol } | null
}

export interface Colaborador {
  /** id del investigador */
  id: number
  nombre: string
  apellido: string
  especialidad: string | null
}

export type AccionHistorial =
  | 'creada'
  | 'asignada'
  | 'estado'
  | 'prioridad'
  | 'plazo'
  | 'colaborador'
  | 'respuesta'
  | 'cancelada'
  | 'vencida'

export interface HistorialEntrada {
  id: number
  fecha: string
  accion: AccionHistorial | string
  detalle: string | null
  actor: string | null
}

// ---------- Asistente de IA ----------
export interface MensajeAsistente {
  role: 'user' | 'assistant'
  content: string
}

export interface FuenteAsistente {
  origen: string
  origenId: number
  titulo: string
  similitud: number
}

export interface RespuestaAsistente {
  respuesta: string
  fuentes: FuenteAsistente[]
}

export interface EstadoAsistente {
  proveedor: string
  modeloChat: string
  modeloEmbeddings: string
  disponible: boolean
  fragmentos: number
  indexando: boolean
  ultimaIndexacion: string | null
  ultimoError: string | null
}
