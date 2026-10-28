import { api } from '../api/client'
import type { ChangePasswordPayload, TelegramEstado, UpdateMePayload, Usuario } from '../types/api'

export async function getMe(): Promise<Usuario> {
  const { data } = await api.get<Usuario>('/usuarios/me')
  return data
}

export async function updateMe(payload: UpdateMePayload): Promise<Usuario> {
  const { data } = await api.put<Usuario>('/usuarios/me', payload)
  return data
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await api.put('/usuarios/me/password', payload)
}

export async function getTelegram(): Promise<TelegramEstado> {
  const { data } = await api.get<TelegramEstado>('/usuarios/me/telegram')
  return data
}

export async function unlinkTelegram(): Promise<void> {
  await api.delete('/usuarios/me/telegram')
}
