import { useEffect, useState } from 'react'
import { Avatar, Card, CardBody, CardFooter, CardHeader, Chip, Link } from '@heroui/react'
import PublicHeader from '../components/PublicHeader'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import { getInvestigadores } from '../services/investigadores'
import type { InvestigadorPublico } from '../types/api'
import { apiError } from '../api/client'
import { iniciales } from '../lib/consultas'
import { Users } from 'lucide-react'

export default function InvestigadoresPage() {
  const [items, setItems] = useState<InvestigadorPublico[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let activo = true
    setLoading(true)
    setError(null)
    getInvestigadores()
      .then((d) => activo && setItems(d))
      .catch((e) => activo && setError(apiError(e)))
      .finally(() => activo && setLoading(false))
    return () => {
      activo = false
    }
  }, [reload])

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Nuestros Investigadores</h1>
          <p className="text-gray-600">
            El equipo de Fundación ARU que atiende las consultas con filtro y las consultas complejas.
          </p>
        </div>

        <ErrorAlert message={error} onRetry={() => setReload((n) => n + 1)} />

        {loading ? (
          <Loading label="Cargando investigadores…" />
        ) : items.length === 0 && !error ? (
          <EmptyState icon={Users} title="Aún no hay investigadores publicados" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {items.map((inv) => (
              <Card key={inv.id} className="h-full">
                <CardHeader className="flex gap-3 items-center">
                  <Avatar name={iniciales(inv.nombre, inv.apellido)} getInitials={(n) => n} color="primary" size="lg" />
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold leading-tight">
                      {inv.nombre} {inv.apellido}
                    </h2>
                    <p className="text-sm text-gray-600">{inv.especialidad || 'Investigador/a'}</p>
                  </div>
                </CardHeader>
                <CardBody className="pt-0 gap-3">
                  <p className="text-sm text-gray-700 whitespace-pre-line">
                    {inv.biografia || 'Sin biografía registrada.'}
                  </p>
                  {inv.areas.length > 0 && (
                    <div className="flex flex-wrap gap-2" aria-label="Áreas">
                      {inv.areas.map((a) => (
                        <Chip key={a.id} size="sm" color="primary" variant="flat">
                          {a.nombre}
                        </Chip>
                      ))}
                    </div>
                  )}
                </CardBody>
                {inv.linkedin && (
                  <CardFooter className="pt-0">
                    <Link href={inv.linkedin} isExternal showAnchorIcon size="sm">
                      Perfil de LinkedIn
                    </Link>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
