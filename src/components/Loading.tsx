import { Spinner } from '@heroui/react'

interface LoadingProps {
  label?: string
  fullScreen?: boolean
}

export default function Loading({ label = 'Cargando…', fullScreen = false }: LoadingProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-gray-600 ${fullScreen ? 'min-h-screen' : 'py-12'}`}
      role="status"
      aria-live="polite"
    >
      <Spinner color="primary" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
