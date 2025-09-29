import { Card, CardBody, Button, Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Select, SelectItem, Tabs, Tab } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'

export default function MyConsultationsPage() {
  const navigate = useNavigate()

  const consultations = [
    { id: '001', type: 'Rápida', title: 'Indicadores de empleo 2024', researcher: '-', status: 'Completada', created: '2025-01-15', completed: '2025-01-20' },
    { id: '002', type: 'Filtrada', title: 'Educación por región', researcher: 'María García', status: 'En Progreso', created: '2025-01-18', completed: '-' },
    { id: '003', type: 'Compleja', title: 'Análisis socioeconómico regional', researcher: 'Juan López', status: 'Pendiente', created: '2025-01-15', completed: '-' },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completada': return 'success'
      case 'En Progreso': return 'warning'
      default: return 'default'
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Mis Consultas</h1>

        <Tabs aria-label="Consultas tabs" className="overflow-x-auto">
          <Tab key="todas" title="Todas" />
          <Tab key="rapidas" title="Rápidas" />
          <Tab key="filtradas" title="Filtradas" />
          <Tab key="complejas" title="Complejas" />
        </Tabs>

        <Card>
          <CardBody className="gap-3 sm:gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <Input placeholder="Buscar consultas..." size="sm" className="sm:size-md" />
              <Select placeholder="Todos los estados" variant="bordered" size="sm" className="sm:size-md">
                <SelectItem key="pendiente">Pendiente</SelectItem>
                <SelectItem key="progreso">En Progreso</SelectItem>
                <SelectItem key="completada">Completada</SelectItem>
              </Select>
              <Select placeholder="Ordenar por: Fecha" variant="bordered" size="sm" className="sm:size-md">
                <SelectItem key="reciente">Fecha (más reciente)</SelectItem>
                <SelectItem key="antigua">Fecha (más antigua)</SelectItem>
                <SelectItem key="estado">Estado</SelectItem>
              </Select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="overflow-x-auto">
            <Table aria-label="Mis consultas" className="min-w-full">
              <TableHeader>
                <TableColumn className="hidden sm:table-cell">ID</TableColumn>
                <TableColumn className="hidden md:table-cell">TIPO</TableColumn>
                <TableColumn>TÍTULO</TableColumn>
                <TableColumn className="hidden lg:table-cell">INVESTIGADOR</TableColumn>
                <TableColumn>ESTADO</TableColumn>
                <TableColumn className="hidden md:table-cell">CREADA</TableColumn>
                <TableColumn className="hidden lg:table-cell">COMPLETADA</TableColumn>
                <TableColumn>ACCIONES</TableColumn>
              </TableHeader>
              <TableBody>
                {consultations.map((consultation) => (
                  <TableRow key={consultation.id}>
                    <TableCell className="hidden sm:table-cell">#{consultation.id}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Chip size="sm" color="primary" variant="flat">{consultation.type}</Chip>
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm">{consultation.title}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">{consultation.researcher}</TableCell>
                    <TableCell>
                      <Chip size="sm" color={getStatusColor(consultation.status)} variant="flat" className="text-xs">
                        {consultation.status}
                      </Chip>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs sm:text-sm">{consultation.created}</TableCell>
                    <TableCell className="hidden lg:table-cell text-xs sm:text-sm">{consultation.completed}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="light"
                        isIconOnly
                        onPress={() => navigate(`/consultations/${consultation.id}`)}
                      >
                        👁️
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardBody>
        </Card>

        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="bordered" size="sm" className="sm:size-md">← Anterior</Button>
          <Button color="primary" size="sm" className="sm:size-md">1</Button>
          <Button variant="bordered" size="sm" className="sm:size-md">2</Button>
          <Button variant="bordered" size="sm" className="sm:size-md">3</Button>
          <Button variant="bordered" size="sm" className="sm:size-md">Siguiente →</Button>
        </div>

        <Button color="primary" size="lg" className="w-full sm:w-auto" onPress={() => navigate('/consultations/new')}>
          + Nueva Consulta
        </Button>
      </div>
    </DashboardLayout>
  )
}