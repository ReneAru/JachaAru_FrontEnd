import { Card, CardBody, Button, Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'

export default function DashboardPage() {
  const navigate = useNavigate()

  const recentConsultations = [
    { id: '001', type: 'Rápida', title: 'Indicadores de empleo 2024', status: 'Completada', date: '2025-01-20' },
    { id: '002', type: 'Filtrada', title: 'Educación por región', status: 'En Progreso', date: '2025-01-18' },
    { id: '003', type: 'Compleja', title: 'Análisis socioeconómico', status: 'Pendiente', date: '2025-01-15' },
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
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Bienvenido, Juan Pérez</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card>
            <CardBody className="text-center py-4">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-1 sm:mb-2">24</div>
              <div className="text-xs sm:text-sm text-gray-600">Total Consultas</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center py-4">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-warning mb-1 sm:mb-2">8</div>
              <div className="text-xs sm:text-sm text-gray-600">Pendientes</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center py-4">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-secondary mb-1 sm:mb-2">12</div>
              <div className="text-xs sm:text-sm text-gray-600">En Progreso</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center py-4">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-success mb-1 sm:mb-2">4</div>
              <div className="text-xs sm:text-sm text-gray-600">Completadas</div>
            </CardBody>
          </Card>
        </div>

        {/* Recent Consultations */}
        <div>
          <h3 className="text-xl sm:text-2xl font-bold mb-4">Consultas Recientes</h3>
          <Card>
            <CardBody className="overflow-x-auto">
              <Table aria-label="Consultas recientes" className="min-w-full">
                <TableHeader>
                  <TableColumn className="hidden sm:table-cell">ID</TableColumn>
                  <TableColumn className="hidden md:table-cell">TIPO</TableColumn>
                  <TableColumn>TÍTULO</TableColumn>
                  <TableColumn>ESTADO</TableColumn>
                  <TableColumn className="hidden sm:table-cell">FECHA</TableColumn>
                  <TableColumn>ACCIONES</TableColumn>
                </TableHeader>
                <TableBody>
                  {recentConsultations.map((consultation) => (
                    <TableRow key={consultation.id}>
                      <TableCell className="hidden sm:table-cell">#{consultation.id}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Chip size="sm" color="primary" variant="flat">{consultation.type}</Chip>
                      </TableCell>
                      <TableCell className="text-xs sm:text-sm">{consultation.title}</TableCell>
                      <TableCell>
                        <Chip size="sm" color={getStatusColor(consultation.status)} variant="flat" className="text-xs">
                          {consultation.status}
                        </Chip>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs sm:text-sm">{consultation.date}</TableCell>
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
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-xl sm:text-2xl font-bold mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <Card isPressable onPress={() => navigate('/consultations/new')} className="hover:scale-105 transition-transform">
              <CardBody className="text-center py-6 sm:py-8">
                <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">⚡</div>
                <h4 className="text-lg sm:text-xl font-semibold">Nueva Consulta Rápida</h4>
              </CardBody>
            </Card>
            <Card isPressable onPress={() => navigate('/consultations/new')} className="hover:scale-105 transition-transform">
              <CardBody className="text-center py-6 sm:py-8">
                <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">🔍</div>
                <h4 className="text-lg sm:text-xl font-semibold">Nueva Consulta Filtrada</h4>
              </CardBody>
            </Card>
            <Card isPressable onPress={() => navigate('/catalog')} className="hover:scale-105 transition-transform">
              <CardBody className="text-center py-6 sm:py-8">
                <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">📖</div>
                <h4 className="text-lg sm:text-xl font-semibold">Explorar Catálogo</h4>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}