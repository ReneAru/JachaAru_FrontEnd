import {
  AlarmClock,
  Ban,
  CalendarClock,
  CirclePlus,
  Flag,
  MessageSquareReply,
  Microscope,
  RefreshCw,
  SlidersHorizontal,
  UserPlus,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type {
  AccionHistorial,
  Consulta,
  ConsultaCompleja,
  ConsultaFiltro,
  ConsultaRapida,
  EstadoConsulta,
  FiltroDetalle,
  InvestigadorRef,
  Prioridad,
  TicketCampos,
  TipoConsulta,
  TipoTicket,
} from '../types/api'

export const TIPOS: TipoConsulta[] = ['rapidas', 'filtros', 'complejas']

export const TIPO_INFO: Record<TipoConsulta, { label: string; corto: string; icon: LucideIcon }> = {
  rapidas: { label: 'Consulta Rápida', corto: 'Rápida', icon: Zap },
  filtros: { label: 'Consulta con Filtro', corto: 'Con filtro', icon: SlidersHorizontal },
  complejas: { label: 'Consulta Compleja', corto: 'Compleja', icon: Microscope },
}

export const ESTADOS: EstadoConsulta[] = ['pendiente', 'en_proceso', 'respondida', 'cancelada']

export const ESTADO_INFO: Record<
  EstadoConsulta,
  { label: string; color: 'default' | 'warning' | 'success' | 'danger' | 'secondary' }
> = {
  pendiente: { label: 'Pendiente', color: 'warning' },
  en_proceso: { label: 'En proceso', color: 'secondary' },
  respondida: { label: 'Respondida', color: 'success' },
  cancelada: { label: 'Cancelada', color: 'danger' },
}

export const ABIERTAS: EstadoConsulta[] = ['pendiente', 'en_proceso']

export function isTipoConsulta(v: string | undefined): v is TipoConsulta {
  return v === 'rapidas' || v === 'filtros' || v === 'complejas'
}

export function filtroDe(tipo: TipoConsulta, c: Consulta): FiltroDetalle | null {
  if (tipo === 'complejas') return null
  return (c as ConsultaRapida | ConsultaFiltro).filtro ?? null
}

export function investigadorDe(tipo: TipoConsulta, c: Consulta): InvestigadorRef | null {
  if (tipo === 'rapidas') return null
  return (c as ConsultaFiltro | ConsultaCompleja).investigador ?? null
}

export function investigadorIdDe(tipo: TipoConsulta, c: Consulta): number | null {
  if (tipo === 'rapidas') return null
  return (c as ConsultaFiltro | ConsultaCompleja).investigadorId ?? null
}

/** Texto corto que describe la consulta (para tablas y encabezados). */
export function tituloConsulta(tipo: TipoConsulta, c: Consulta): string {
  if (tipo === 'complejas') return (c as ConsultaCompleja).consulta
  const f = filtroDe(tipo, c)
  if (!f) return `Consulta #${c.id}`
  const partes = [f.indicador?.indicador, f.desegregacion?.desagregacion, f.year?.year].filter(Boolean)
  return partes.join(' · ') || `Consulta #${c.id}`
}

export function nombreInvestigador(inv: InvestigadorRef | null | undefined): string {
  return inv ? `${inv.nombre} ${inv.apellido}` : 'Sin asignar'
}

export function iniciales(nombres?: string, apellidos?: string): string {
  return `${nombres?.[0] ?? ''}${apellidos?.[0] ?? ''}`.toUpperCase() || '?'
}

const fmtFecha = new Intl.DateTimeFormat('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })

/** Formatea fechas ISO o YYYY-MM-DD (estas últimas sin desfase de zona horaria). */
export function formatFecha(v: string | null | undefined): string {
  if (!v) return '—'
  const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(v)
  const d = soloFecha ? new Date(`${v}T12:00:00`) : new Date(v)
  return Number.isNaN(d.getTime()) ? v : fmtFecha.format(d)
}

const fmtNumero = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 })

export function formatNumero(n: number | string | null | undefined): string {
  if (n === null || n === undefined || n === '') return '—'
  const v = typeof n === 'string' ? Number(n) : n
  return Number.isFinite(v) ? fmtNumero.format(v) : String(n)
}

export function formatBs(costo: string | number): string {
  const v = Number(costo)
  return `Bs. ${Number.isFinite(v) ? v.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : costo}`
}

export const ROL_LABEL = { usuario: 'Usuario', investigador: 'Investigador', admin: 'Administrador' } as const

/** Fecha de hoy en formato YYYY-MM-DD (zona local), para `min` de inputs date. */
export function hoyISO(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Clave única para una consulta en listas combinadas. */
export function tipoKey(item: { tipo: TipoConsulta; consulta: { id: number } }): string {
  return `${item.tipo}-${item.consulta.id}`
}

export function isTicket(tipo: TipoConsulta): tipo is TipoTicket {
  return tipo === 'filtros' || tipo === 'complejas'
}

/** Código visible de la consulta; los registros antiguos sin código usan #id. */
export function codigoDe(c: { id: number; codigo?: string | null }): string {
  return c.codigo || `#${c.id}`
}

export function ticketDe(tipo: TipoConsulta, c: Consulta): TicketCampos | null {
  return isTicket(tipo) ? (c as ConsultaFiltro | ConsultaCompleja) : null
}

export const PRIORIDADES: Prioridad[] = ['urgente', 'alta', 'media', 'baja']

export const PRIORIDAD_INFO: Record<
  Prioridad,
  { label: string; color: 'danger' | 'warning' | 'primary' | 'default'; orden: number }
> = {
  urgente: { label: 'Urgente', color: 'danger', orden: 4 },
  alta: { label: 'Alta', color: 'warning', orden: 3 },
  media: { label: 'Media', color: 'primary', orden: 2 },
  baja: { label: 'Baja', color: 'default', orden: 1 },
}

/** Peso para ordenar por prioridad (las consultas rápidas no tienen prioridad). */
export function pesoPrioridad(tipo: TipoConsulta, c: Consulta): number {
  const p = ticketDe(tipo, c)?.prioridad
  return p ? PRIORIDAD_INFO[p].orden : 0
}

export const ACCION_INFO: Record<AccionHistorial, { label: string; icon: LucideIcon }> = {
  creada: { label: 'Consulta creada', icon: CirclePlus },
  asignada: { label: 'Asignación', icon: UserPlus },
  estado: { label: 'Cambio de estado', icon: RefreshCw },
  prioridad: { label: 'Cambio de prioridad', icon: Flag },
  plazo: { label: 'Fecha comprometida', icon: CalendarClock },
  colaborador: { label: 'Equipo', icon: Users },
  respuesta: { label: 'Respuesta registrada', icon: MessageSquareReply },
  cancelada: { label: 'Consulta cancelada', icon: Ban },
  vencida: { label: 'Plazo vencido', icon: AlarmClock },
}

const fmtFechaHora = new Intl.DateTimeFormat('es-BO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatFechaHora(v: string | null | undefined): string {
  if (!v) return '—'
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? v : fmtFechaHora.format(d)
}

const fmtRelativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

/** "hace 5 minutos", "ayer"… (cae a fecha absoluta pasada una semana). */
export function formatRelativo(v: string | null | undefined, ahora = Date.now()): string {
  if (!v) return '—'
  const t = new Date(v).getTime()
  if (Number.isNaN(t)) return v
  const seg = Math.round((t - ahora) / 1000)
  const abs = Math.abs(seg)
  if (abs < 45) return 'hace un momento'
  if (abs < 3600) return fmtRelativo.format(Math.round(seg / 60), 'minute')
  if (abs < 86400) return fmtRelativo.format(Math.round(seg / 3600), 'hour')
  if (abs < 7 * 86400) return fmtRelativo.format(Math.round(seg / 86400), 'day')
  return formatFechaHora(v)
}
