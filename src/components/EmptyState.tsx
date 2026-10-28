import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: ReactNode
  action?: ReactNode
}

export default function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
      <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-aru-gris-100 text-aru-gris-500" aria-hidden="true">
        <Icon className="h-7 w-7" strokeWidth={1.75} />
      </div>
      <p className="text-lg font-semibold">{title}</p>
      {description && <div className="text-sm text-gray-600 max-w-md">{description}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
