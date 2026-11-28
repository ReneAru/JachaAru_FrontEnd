import { api } from '../api/client'
import type { EstadoAsistente, MensajeAsistente, RespuestaAsistente } from '../types/api'

// Los modelos locales pueden tardar: se amplía el tiempo de espera.
const TIEMPO_IA = 180_000

export async function preguntarAsistente(
  pregunta: string,
  historial: MensajeAsistente[],
): Promise<RespuestaAsistente> {
  const { data } = await api.post<RespuestaAsistente>(
    '/asistente/preguntar',
    { pregunta, historial },
    { timeout: TIEMPO_IA },
  )
  return data
}

export async function getEstadoAsistente(): Promise<EstadoAsistente> {
  const { data } = await api.get<EstadoAsistente>('/asistente/estado')
  return data
}

export async function reindexarAsistente(): Promise<{ indexados: number }> {
  const { data } = await api.post<{ indexados: number }>('/asistente/reindexar', null, { timeout: TIEMPO_IA })
  return data
}
