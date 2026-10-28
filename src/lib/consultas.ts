import { Microscope, SlidersHorizontal, Zap, type LucideIcon } from 'lucide-react'
import type {
  Consulta,
  ConsultaCompleja,
  ConsultaFiltro,
  ConsultaRapida,
  EstadoConsulta,
  FiltroDetalle,
  InvestigadorRef,
  TipoConsulta,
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
