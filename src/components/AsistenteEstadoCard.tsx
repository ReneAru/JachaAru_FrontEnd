import { useEffect, useState } from 'react'
import { Button, Card, CardBody, Chip } from '@heroui/react'
import { RefreshCw } from 'lucide-react'
import { apiError } from '../api/client'
import { getEstadoAsistente, reindexarAsistente } from '../services/asistente'
import type { EstadoAsistente } from '../types/api'

/** Estado del proveedor de IA y reindexación manual (solo administradores). */
export default function AsistenteEstadoCard() {
  const [estado, setEstado] = useState<EstadoAsistente | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cargar = () => {
    getEstadoAsistente()
      .then(setEstado)
      .catch((e: unknown) => setError(apiError(e)))
  }

  useEffect(cargar, [])

  const reindexar = async () => {
    setCargando(true)
    setError(null)
    try {
      await reindexarAsistente()
      cargar()
    } catch (e) {
      setError(apiError(e))
    } finally {
      setCargando(false)
    }
  }

  return (
    <Card shadow="sm">
      <CardBody className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
        <div className="flex-1 space-y-1">
          {estado ? (
            <>
              <p>
                <Chip size="sm" color={estado.disponible ? 'success' : 'danger'} variant="flat" className="mr-2">
                  {estado.disponible ? 'Conectado' : 'Sin conexión'}
                </Chip>
                {estado.proveedor} · chat {estado.modeloChat ? <code>{estado.modeloChat}</code> : 'sin modelo (respuesta directa del catálogo)'} · embeddings{' '}
                <code>{estado.modeloEmbeddings}</code>
              </p>
              <p className="text-gray-600">
                {estado.fragmentos} fragmentos indexados
                {estado.ultimaIndexacion && ` · última sincronización ${new Date(estado.ultimaIndexacion).toLocaleString()}`}
              </p>
              {estado.ultimoError && <p className="text-danger">Último error: {estado.ultimoError}</p>}
            </>
          ) : (
            <p className="text-gray-500">Cargando estado del asistente…</p>
          )}
          {error && <p className="text-danger">{error}</p>}
        </div>
        <Button
          size="sm"
          variant="bordered"
          startContent={!cargando && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          isLoading={cargando}
          onPress={() => void reindexar()}
        >
          Reindexar
        </Button>
      </CardBody>
    </Card>
  )
}
