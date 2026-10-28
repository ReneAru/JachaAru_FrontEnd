import { api } from '../api/client'
import type { InvestigadorPublico } from '../types/api'

export async function getInvestigadores(): Promise<InvestigadorPublico[]> {
  const { data } = await api.get<InvestigadorPublico[]>('/investigadores')
  return data
}

export async function getInvestigador(id: number): Promise<InvestigadorPublico> {
  const { data } = await api.get<InvestigadorPublico>(`/investigadores/${id}`)
  return data
}
