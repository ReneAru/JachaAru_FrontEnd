import { Button, Card, CardBody } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import { ShieldX } from 'lucide-react'

export default function ForbiddenPage() {
  const navigate = useNavigate()
  return (
    <Card>
      <CardBody>
        <EmptyState
          icon={ShieldX}
          title="Acceso restringido (403)"
          description="Tu cuenta no tiene permisos para ver esta sección."
          action={
            <Button color="primary" onPress={() => navigate('/dashboard')}>
              Volver al inicio
            </Button>
          }
        />
      </CardBody>
    </Card>
  )
}
