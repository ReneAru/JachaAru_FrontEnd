import { api } from '../api/client'
import type {
  AdminUpdateUsuarioPayload,
  InvestigadorDetalle,
  InvestigadorPayload,
  Usuario,
} from '../types/api'

export async function listUsuarios(): Promise<Usuario[]> {
  const { data } = await api.get<Usuario[]>('/usuarios')
  return data
}

export async function updateUsuario(id: number, payload: AdminUpdateUsuarioPayload): Promise<Usuario> {
  const { data } = await api.put<Usuario>(`/usuarios/${id}`, payload)
  return data
}

export async function deleteUsuario(id: number): Promise<void> {
  await api.delete(`/usuarios/${id}`)
}

export async function getInvestigadorDetalle(id: number): Promise<InvestigadorDetalle> {
  const { data } = await api.get<InvestigadorDetalle>(`/investigadores/${id}/detalle`)
  return data
}

export async function createInvestigador(payload: InvestigadorPayload): Promise<InvestigadorDetalle> {
  const { data } = await api.post<InvestigadorDetalle>('/investigadores', payload)
  return data
}

export async function updateInvestigador(id: number, payload: Partial<InvestigadorPayload>): Promise<InvestigadorDetalle> {
  const { data } = await api.put<InvestigadorDetalle>(`/investigadores/${id}`, payload)
  return data
}

export async function deleteInvestigador(id: number): Promise<void> {
  await api.delete(`/investigadores/${id}`)
}
