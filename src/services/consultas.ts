import { api } from '../api/client'
import type {
  Colaborador,
  Consulta,
  HistorialEntrada,
  Mensaje,
  TipoTicket,
  ConsultaCompleja,
  ConsultaConTipo,
  ConsultaFiltro,
  ConsultaRapida,
  CreateComplejaPayload,
  CreateFiltroPayload,
  CreateRapidaPayload,
  CreateRespuestaPayload,
  EstadoConsulta,
  Respuesta,
  ResumenConsultas,
  TipoConsulta,
  UpdateConsultaPayload,
} from '../types/api'
import { TIPOS } from '../lib/consultas'

const base = (tipo: TipoConsulta) => `/consultations/${tipo}`

export async function listConsultas(tipo: TipoConsulta, estado?: EstadoConsulta): Promise<Consulta[]> {
  const { data } = await api.get<Consulta[]>(base(tipo), { params: estado ? { estado } : undefined })
  return data
}

/** Las tres listas combinadas, ordenadas de la más reciente a la más antigua. */
export async function listTodas(estado?: EstadoConsulta): Promise<ConsultaConTipo[]> {
  const listas = await Promise.all(
    TIPOS.map(async (tipo) => (await listConsultas(tipo, estado)).map((consulta) => ({ tipo, consulta }))),
  )
  return listas
    .flat()
    .sort((a, b) => new Date(b.consulta.createdAt).getTime() - new Date(a.consulta.createdAt).getTime())
}

export async function getConsulta(tipo: TipoConsulta, id: number): Promise<Consulta> {
  const { data } = await api.get<Consulta>(`${base(tipo)}/${id}`)
  return data
}

export async function createRapida(payload: CreateRapidaPayload): Promise<ConsultaRapida> {
  const { data } = await api.post<ConsultaRapida>(base('rapidas'), payload)
  return data
}

export async function createFiltro(payload: CreateFiltroPayload): Promise<ConsultaFiltro> {
  const { data } = await api.post<ConsultaFiltro>(base('filtros'), payload)
  return data
}

export async function createCompleja(payload: CreateComplejaPayload): Promise<ConsultaCompleja> {
  const { data } = await api.post<ConsultaCompleja>(base('complejas'), payload)
  return data
}

export async function updateConsulta(tipo: TipoConsulta, id: number, payload: UpdateConsultaPayload): Promise<Consulta> {
  const { data } = await api.put<Consulta>(`${base(tipo)}/${id}`, payload)
  return data
}

export async function cancelarConsulta(tipo: TipoConsulta, id: number): Promise<Consulta> {
  const { data } = await api.post<Consulta>(`${base(tipo)}/${id}/cancelar`)
  return data
}

export async function getRespuestas(tipo: TipoConsulta, id: number): Promise<Respuesta[]> {
  const { data } = await api.get<Respuesta[]>(`${base(tipo)}/${id}/respuestas`)
  return data
}

export async function addRespuesta(tipo: TipoConsulta, id: number, payload: CreateRespuestaPayload): Promise<Respuesta> {
  const { data } = await api.post<Respuesta>(`${base(tipo)}/${id}/respuestas`, payload)
  return data
}

export async function deleteConsulta(tipo: TipoConsulta, id: number): Promise<void> {
  await api.delete(`${base(tipo)}/${id}`)
}

export async function getResumenConsultas(): Promise<ResumenConsultas> {
  const { data } = await api.get<ResumenConsultas>('/consultations/resumen')
  return data
}

// ---------- Tickets ----------
export async function getHistorial(tipo: TipoConsulta, id: number): Promise<HistorialEntrada[]> {
  const { data } = await api.get<HistorialEntrada[]>(`${base(tipo)}/${id}/historial`)
  return data
}

export async function getMensajes(tipo: TipoTicket, id: number): Promise<Mensaje[]> {
  const { data } = await api.get<Mensaje[]>(`${base(tipo)}/${id}/mensajes`)
  return data
}

export async function enviarMensaje(tipo: TipoTicket, id: number, texto: string): Promise<Mensaje> {
  const { data } = await api.post<Mensaje>(`${base(tipo)}/${id}/mensajes`, { texto })
  return data
}

export async function getColaboradores(tipo: TipoTicket, id: number): Promise<Colaborador[]> {
  const { data } = await api.get<Colaborador[]>(`${base(tipo)}/${id}/colaboradores`)
  return data
}

export async function addColaborador(tipo: TipoTicket, id: number, investigadorId: number): Promise<Colaborador[]> {
  const { data } = await api.post<Colaborador[]>(`${base(tipo)}/${id}/colaboradores/${investigadorId}`)
  return data
}

export async function removeColaborador(tipo: TipoTicket, id: number, investigadorId: number): Promise<void> {
  await api.delete(`${base(tipo)}/${id}/colaboradores/${investigadorId}`)
}
