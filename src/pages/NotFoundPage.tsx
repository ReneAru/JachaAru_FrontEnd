import { Button } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PublicHeader from '../components/PublicHeader'
import { Compass } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      <EmptyState
        icon={Compass}
        title="Página no encontrada"
        description="La dirección que buscas no existe o fue movida."
        action={
          <Button color="primary" onPress={() => navigate('/')}>
            Ir al inicio
          </Button>
        }
      />
    </div>
  )
}
