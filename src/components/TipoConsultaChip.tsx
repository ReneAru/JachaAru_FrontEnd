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
  return (
    <Chip size={size} color="primary" variant="flat" startContent={<span aria-hidden="true">{info.icon}</span>}>
      {long ? info.label : info.corto}
    </Chip>
  )
}
