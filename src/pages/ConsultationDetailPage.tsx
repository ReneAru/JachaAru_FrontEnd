import { Card, CardBody, Button, Chip, Avatar } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'

export default function ConsultationDetailPage() {
  const navigate = useNavigate()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Button variant="bordered" onPress={() => navigate('/consultations')}>
          ← Volver a Mis Consultas
        </Button>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <Card>
              <CardBody className="gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">Consulta #001</h1>
                    <Chip color="primary">Consulta Rápida</Chip>
                  </div>
                  <Chip color="success" size="lg">● Completada</Chip>
                </div>
                <h3 className="text-xl font-semibold">Indicadores de empleo 2024</h3>
                <p className="text-gray-600">
                  Consulta sobre indicadores de empleo para el año 2024, incluyendo tasas de desempleo,
                  empleo formal e informal, y población económicamente activa.
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="text-xl font-bold mb-4">Detalles de la Consulta</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-gray-700 mb-1">Categoría</p>
                    <p>Economía</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 mb-1">Tema</p>
                    <p>Mercado Laboral</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 mb-1">Indicadores</p>
                    <div className="flex gap-2 flex-wrap">
                      <Chip size="sm" color="primary" variant="flat">Tasa de Desempleo</Chip>
                      <Chip size="sm" color="primary" variant="flat">Tasa de Empleo</Chip>
                      <Chip size="sm" color="primary" variant="flat">PEA</Chip>
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 mb-1">Fuente de Datos</p>
                    <p>Encuesta Continua de Empleo</p>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="text-xl font-bold mb-4">Respuesta</h3>
                <div className="bg-gray-100 p-4 rounded-lg mb-4">
                  <p className="font-semibold mb-2">Resumen de Resultados</p>
                  <p className="text-gray-700 mb-2">
                    Los datos solicitados han sido procesados y están disponibles para descarga.
                    Los resultados incluyen las tasas de desempleo por departamento y género para
                    los años 2023 y 2024.
                  </p>
                  <p className="text-gray-700">
                    Se observa una tendencia de disminución en la tasa de desempleo nacional del
                    5.2% en 2023 al 4.8% en 2024.
                  </p>
                </div>

                <h4 className="font-semibold mb-2">Archivos Adjuntos</h4>
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardBody className="flex-row justify-between items-center">
                      <div className="flex gap-3 items-center">
                        <span className="text-3xl">📊</span>
                        <div>
                          <p className="font-semibold">datos_empleo_2024.xlsx</p>
                          <p className="text-sm text-gray-600">2.4 MB</p>
                        </div>
                      </div>
                      <Button color="primary" size="sm">📥</Button>
                    </CardBody>
                  </Card>
                  <Card>
                    <CardBody className="flex-row justify-between items-center">
                      <div className="flex gap-3 items-center">
                        <span className="text-3xl">📄</span>
                        <div>
                          <p className="font-semibold">informe_metodologia.pdf</p>
                          <p className="text-sm text-gray-600">856 KB</p>
                        </div>
                      </div>
                      <Button color="primary" size="sm">📥</Button>
                    </CardBody>
                  </Card>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardBody>
                <h4 className="font-semibold mb-4">Estado y Cronología</h4>
                <div className="space-y-4">
                  <div className="border-l-2 border-primary pl-4">
                    <p className="font-semibold">Creada</p>
                    <p className="text-sm text-gray-600">15 Enero 2025, 10:30</p>
                  </div>
                  <div className="border-l-2 border-primary pl-4">
                    <p className="font-semibold">En Proceso</p>
                    <p className="text-sm text-gray-600">15 Enero 2025, 14:20</p>
                  </div>
                  <div className="border-l-2 border-primary pl-4">
                    <p className="font-semibold">Completada</p>
                    <p className="text-sm text-gray-600">20 Enero 2025, 09:15</p>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h4 className="font-semibold mb-4">Procesado por</h4>
                <div className="flex gap-3 items-center">
                  <Avatar name="SA" size="lg" color="primary" />
                  <div>
                    <h4 className="font-semibold">Sistema Automático</h4>
                    <p className="text-sm text-gray-600">Consulta Rápida</p>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="gap-2">
                <h4 className="font-semibold mb-2">Acciones</h4>
                <Button color="primary" className="w-full">📥 Descargar Todo</Button>
                <Button variant="bordered" className="w-full">🔄 Solicitar Actualización</Button>
                <Button variant="bordered" className="w-full">💬 Contactar Soporte</Button>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}