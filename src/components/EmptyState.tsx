import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: string
  title: string
  description?: ReactNode
  action?: ReactNode
}

export default function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
      <div className="text-5xl mb-2" aria-hidden="true">{icon}</div>
      <p className="text-lg font-semibold">{title}</p>
      {description && <div className="text-sm text-gray-600 max-w-md">{description}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
