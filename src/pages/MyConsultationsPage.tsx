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
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">Mis Consultas</h1>

        <Tabs aria-label="Consultas tabs">
          <Tab key="todas" title="Todas" />
          <Tab key="rapidas" title="Rápidas" />
          <Tab key="filtradas" title="Filtradas" />
          <Tab key="complejas" title="Complejas" />
        </Tabs>

        <Card>
          <CardBody className="gap-4">
            <div className="grid grid-cols-3 gap-4">
              <Input placeholder="Buscar consultas..." />
              <Select placeholder="Todos los estados" variant="bordered">
                <SelectItem key="pendiente" value="pendiente">Pendiente</SelectItem>
                <SelectItem key="progreso" value="progreso">En Progreso</SelectItem>
                <SelectItem key="completada" value="completada">Completada</SelectItem>
              </Select>
              <Select placeholder="Ordenar por: Fecha" variant="bordered">
                <SelectItem key="reciente" value="reciente">Fecha (más reciente)</SelectItem>
                <SelectItem key="antigua" value="antigua">Fecha (más antigua)</SelectItem>
                <SelectItem key="estado" value="estado">Estado</SelectItem>
              </Select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Table aria-label="Mis consultas">
              <TableHeader>
                <TableColumn>ID</TableColumn>
                <TableColumn>TIPO</TableColumn>
                <TableColumn>TÍTULO</TableColumn>
                <TableColumn>INVESTIGADOR</TableColumn>
                <TableColumn>ESTADO</TableColumn>
                <TableColumn>CREADA</TableColumn>
                <TableColumn>COMPLETADA</TableColumn>
                <TableColumn>ACCIONES</TableColumn>
              </TableHeader>
              <TableBody>
                {consultations.map((consultation) => (
                  <TableRow key={consultation.id}>
                    <TableCell>#{consultation.id}</TableCell>
                    <TableCell>
                      <Chip size="sm" color="primary" variant="flat">{consultation.type}</Chip>
                    </TableCell>
                    <TableCell>{consultation.title}</TableCell>
                    <TableCell>{consultation.researcher}</TableCell>
                    <TableCell>
                      <Chip size="sm" color={getStatusColor(consultation.status)} variant="flat">
                        {consultation.status}
                      </Chip>
                    </TableCell>
                    <TableCell>{consultation.created}</TableCell>
                    <TableCell>{consultation.completed}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="light"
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

        <div className="flex justify-center gap-2">
          <Button variant="bordered">← Anterior</Button>
          <Button color="primary">1</Button>
          <Button variant="bordered">2</Button>
          <Button variant="bordered">3</Button>
          <Button variant="bordered">Siguiente →</Button>
        </div>

        <Button color="primary" size="lg" onPress={() => navigate('/consultations/new')}>
          + Nueva Consulta
        </Button>
      </div>
    </DashboardLayout>
  )
}