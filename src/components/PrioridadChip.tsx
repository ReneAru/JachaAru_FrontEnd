import { Chip } from '@heroui/react'
import { Flag } from 'lucide-react'
import type { Prioridad } from '../types/api'
import { PRIORIDAD_INFO } from '../lib/consultas'

interface PrioridadChipProps {
  prioridad: Prioridad
  size?: 'sm' | 'md' | 'lg'
  /** Muestra "Prioridad alta" en lugar de solo "Alta". */
  long?: boolean
}

export default function PrioridadChip({ prioridad, size = 'sm', long = false }: PrioridadChipProps) {
  const info = PRIORIDAD_INFO[prioridad] ?? { label: prioridad, color: 'default' as const }
  return (
    <Chip
      size={size}
      color={info.color}
      variant={prioridad === 'urgente' ? 'solid' : 'flat'}
      startContent={<Flag className="h-3 w-3 ml-1" aria-hidden="true" />}
    >
      {long ? `Prioridad ${info.label.toLowerCase()}` : info.label}
    </Chip>
  )
}
