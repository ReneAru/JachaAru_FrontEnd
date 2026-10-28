import { Alert, Button } from '@heroui/react'

interface ErrorAlertProps {
  message: string | null
  onRetry?: () => void
}

export default function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  if (!message) return null
  return (
    <Alert
      color="danger"
      variant="flat"
      title={message}
      endContent={
        onRetry ? (
          <Button size="sm" color="danger" variant="light" onPress={onRetry}>
            Reintentar
          </Button>
        ) : undefined
      }
    />
  )
}
