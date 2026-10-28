import { Chip } from '@heroui/react'
import type { TipoConsulta } from '../types/api'
import { TIPO_INFO } from '../lib/consultas'

interface TipoConsultaChipProps {
  tipo: TipoConsulta
  size?: 'sm' | 'md' | 'lg'
  long?: boolean
}

export default function TipoConsultaChip({ tipo, size = 'sm', long = false }: TipoConsultaChipProps) {
  const info = TIPO_INFO[tipo]
  const Icon = info.icon
  return (
    <Chip size={size} color="primary" variant="flat" startContent={<Icon className="h-3.5 w-3.5 ml-1" aria-hidden="true" />}>
      {long ? info.label : info.corto}
    </Chip>
  )
}
