import { Chip } from '@heroui/react'
import type { EstadoConsulta } from '../types/api'
import { ESTADO_INFO } from '../lib/consultas'

interface EstadoChipProps {
  estado: EstadoConsulta
  size?: 'sm' | 'md' | 'lg'
}

export default function EstadoChip({ estado, size = 'sm' }: EstadoChipProps) {
  const info = ESTADO_INFO[estado] ?? { label: estado, color: 'default' as const }
  return (
    <Chip size={size} color={info.color} variant="flat">
      {info.label}
    </Chip>
  )
}
