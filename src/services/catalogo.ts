import { api } from '../api/client'
import type {
  CatalogoResumen,
  Categoria,
  IndicadorCatalogo,
  OpcionesCatalogo,
  OpcionesQuery,
  Serie,
} from '../types/api'

export async function getResumen(): Promise<CatalogoResumen> {
  const { data } = await api.get<CatalogoResumen>('/catalogo/resumen')
  return data
}

export async function getIndicadores(): Promise<IndicadorCatalogo[]> {
  const { data } = await api.get<IndicadorCatalogo[]>('/catalogo/indicadores')
  return data
}

export async function getOpciones(query: OpcionesQuery = {}): Promise<OpcionesCatalogo> {
  const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== null))
  const { data } = await api.get<OpcionesCatalogo>('/catalogo/opciones', { params })
  return data
}

export async function getSerie(indicadorId: number, desegregacionId: number): Promise<Serie> {
  const { data } = await api.get<Serie>('/catalogo/serie', { params: { indicadorId, desegregacionId } })
  return data
}

export async function getCategorias(): Promise<Categoria[]> {
  const { data } = await api.get<Categoria[]>('/categorias')
  return data
}
