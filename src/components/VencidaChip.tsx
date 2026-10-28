import { Chip } from '@heroui/react'
import { AlarmClock } from 'lucide-react'

export default function VencidaChip({ size = 'sm' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <Chip size={size} color="danger" variant="solid" startContent={<AlarmClock className="h-3 w-3 ml-1" aria-hidden="true" />}>
      Vencida
    </Chip>
  )
}
