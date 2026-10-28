import { useState } from 'react'
import { Alert, Avatar, Button, Card, CardBody, Chip, Select, SelectItem } from '@heroui/react'
import { UserMinus, UserPlus, Users } from 'lucide-react'
import type { Colaborador, InvestigadorPublico, InvestigadorRef } from '../types/api'
import { iniciales } from '../lib/consultas'

interface EquipoCardProps {
  responsable: InvestigadorRef | null
  responsableId: number | null
  colaboradores: Colaborador[]
  /** Admin o investigador responsable: puede sumar y quitar colaboradores. */
  puedeEditar: boolean
  investigadores: InvestigadorPublico[]
  onAgregar: (investigadorId: number) => Promise<void>
  onQuitar: (investigadorId: number) => Promise<void>
}

export default function EquipoCard({
  responsable,
  responsableId,
  colaboradores,
  puedeEditar,
  investigadores,
  onAgregar,
  onQuitar,
}: EquipoCardProps) {
  const [seleccion, setSeleccion] = useState('')
  const [ocupado, setOcupado] = useState<number | 'agregar' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const enEquipo = new Set([responsableId, ...colaboradores.map((c) => c.id)])
  const disponibles = investigadores.filter((i) => !enEquipo.has(i.id))

  const ejecutar = async (clave: number | 'agregar', fn: () => Promise<void>) => {
    setOcupado(clave)
    setError(null)
    try {
      await fn()
      if (clave === 'agregar') setSeleccion('')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setOcupado(null)
    }
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-6 gap-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" aria-hidden="true" /> Equipo
        </h3>
        {error && <Alert color="danger" variant="flat" title={error} />}
        <ul className="space-y-3" aria-label="Integrantes del equipo">
          <li className="flex items-center gap-3">
            <Avatar
              size="sm"
              color="primary"
              name={responsable ? iniciales(responsable.nombre, responsable.apellido) : '?'}
              getInitials={(n) => n}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">
                {responsable ? `${responsable.nombre} ${responsable.apellido}` : 'Sin asignar'}
              </p>
              <Chip size="sm" color="primary" variant="flat">
                Responsable
              </Chip>
            </div>
          </li>
          {colaboradores.map((c) => (
            <li key={c.id} className="flex items-center gap-3">
              <Avatar size="sm" name={iniciales(c.nombre, c.apellido)} getInitials={(n) => n} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">
                  {c.nombre} {c.apellido}
                </p>
                <p className="text-xs text-gray-500 truncate">Colaborador{c.especialidad ? ` · ${c.especialidad}` : ''}</p>
              </div>
              {puedeEditar && (
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  color="danger"
                  aria-label={`Quitar a ${c.nombre} ${c.apellido} del equipo`}
                  isLoading={ocupado === c.id}
                  onPress={() => ejecutar(c.id, () => onQuitar(c.id))}
                >
                  <UserMinus className="h-4 w-4" />
                </Button>
              )}
            </li>
          ))}
        </ul>
        {colaboradores.length === 0 && <p className="text-xs text-gray-500">Sin colaboradores por ahora.</p>}

        {puedeEditar && (
          <div className="flex flex-col gap-2">
            <Select
              label="Agregar colaborador"
              variant="bordered"
              size="sm"
              placeholder={disponibles.length ? 'Seleccionar investigador…' : 'No hay más investigadores'}
              isDisabled={disponibles.length === 0}
              selectedKeys={seleccion ? [seleccion] : []}
              onSelectionChange={(keys) => setSeleccion((Array.from(keys)[0] as string | undefined) ?? '')}
            >
              {disponibles.map((i) => (
                <SelectItem key={String(i.id)} textValue={`${i.nombre} ${i.apellido}`}>
                  {i.nombre} {i.apellido}
                  {i.especialidad ? <span className="text-gray-500"> · {i.especialidad}</span> : null}
                </SelectItem>
              ))}
            </Select>
            <Button
              size="sm"
              color="primary"
              variant="flat"
              isDisabled={!seleccion}
              isLoading={ocupado === 'agregar'}
              startContent={ocupado === 'agregar' ? undefined : <UserPlus className="h-4 w-4" aria-hidden="true" />}
              onPress={() => ejecutar('agregar', () => onAgregar(Number(seleccion)))}
            >
              Agregar al equipo
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
