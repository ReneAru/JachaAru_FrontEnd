import { Card, CardBody, Button, Select, SelectItem, Input, Checkbox } from '@heroui/react'
import DashboardLayout from '../layouts/DashboardLayout'

export default function NewConsultationPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Crear Nueva Consulta</h1>

        {/* Wizard Steps */}
        <div className="flex items-center justify-between mb-6 sm:mb-8 overflow-x-auto">
          {['Tipo', 'Categoría', 'Filtros', 'Fechas', 'Revisar'].map((step, idx) => (
            <div key={idx} className="flex flex-col items-center min-w-[60px]">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base ${
                idx === 0 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                {idx + 1}
              </div>
              <span className="text-xs sm:text-sm mt-2">{step}</span>
            </div>
          ))}
        </div>

        {/* Step 1: Type Selection */}
        <Card>
          <CardBody className="p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Paso 1: Selecciona el Tipo de Consulta</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <Card isPressable className="border-2 border-primary">
                <CardBody className="text-center p-6">
                  <div className="text-6xl mb-4">⚡</div>
                  <h3 className="text-xl font-bold mb-2">Consulta Rápida</h3>
                  <p className="text-gray-600 mb-4">Solicitudes simples usando filtros predefinidos</p>
                  <ul className="text-left text-sm text-gray-600 space-y-1">
                    <li>• Filtros predefinidos</li>
                    <li>• Respuesta: 1-2 días</li>
                    <li>• Ideal para reportes estándar</li>
                  </ul>
                </CardBody>
              </Card>

              <Card isPressable>
                <CardBody className="text-center p-6">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold mb-2">Consulta Filtrada</h3>
                  <p className="text-gray-600 mb-4">Criterios de filtrado personalizados</p>
                  <ul className="text-left text-sm text-gray-600 space-y-1">
                    <li>• Filtros personalizados</li>
                    <li>• Respuesta: 3-5 días</li>
                    <li>• Investigador asignado</li>
                  </ul>
                </CardBody>
              </Card>

              <Card isPressable>
                <CardBody className="text-center p-6">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-xl font-bold mb-2">Consulta Compleja</h3>
                  <p className="text-gray-600 mb-4">Análisis personalizado e investigación</p>
                  <ul className="text-left text-sm text-gray-600 space-y-1">
                    <li>• Análisis personalizado</li>
                    <li>• Respuesta: 7-14 días</li>
                    <li>• Con metodología detallada</li>
                  </ul>
                </CardBody>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-4">
              <Button variant="bordered" className="w-full sm:w-auto">Cancelar</Button>
              <Button color="primary" className="w-full sm:w-auto">Siguiente Paso →</Button>
            </div>
          </CardBody>
        </Card>

        {/* Configuration Form */}
        <Card>
          <CardBody className="p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Configurar Filtros</h2>

            <form className="space-y-4">
              <Select label="Categoría *" variant="bordered" placeholder="Seleccionar categoría...">
                <SelectItem key="economia">Economía</SelectItem>
                <SelectItem key="salud">Salud</SelectItem>
                <SelectItem key="educacion">Educación</SelectItem>
                <SelectItem key="empleo">Empleo</SelectItem>
              </Select>

              <Select label="Tema *" variant="bordered" placeholder="Seleccionar tema...">
                <SelectItem key="mercado">Mercado Laboral</SelectItem>
                <SelectItem key="ingresos">Ingresos y Salarios</SelectItem>
                <SelectItem key="pobreza">Pobreza</SelectItem>
              </Select>

              <Select
                label="Indicadores * (múltiple)"
                variant="bordered"
                placeholder="Seleccionar indicadores..."
                selectionMode="multiple"
              >
                <SelectItem key="desempleo">Tasa de Desempleo</SelectItem>
                <SelectItem key="empleo">Tasa de Empleo</SelectItem>
                <SelectItem key="pea">Población Económicamente Activa</SelectItem>
                <SelectItem key="salario">Salario Promedio</SelectItem>
              </Select>

              <div className="space-y-2">
                <label className="text-sm font-medium">Tipos de Desagregación</label>
                <div className="space-y-2">
                  <Checkbox>Geográfico</Checkbox>
                  <Checkbox>Grupo de Edad</Checkbox>
                  <Checkbox>Género</Checkbox>
                  <Checkbox>Nivel Educativo</Checkbox>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input type="date" label="Fecha de Inicio *" variant="bordered" />
                <Input type="date" label="Fecha de Fin" variant="bordered" />
              </div>

              <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-4 mt-6 sm:mt-8">
                <Button variant="bordered" className="w-full sm:w-auto">← Anterior</Button>
                <Button color="primary" className="w-full sm:w-auto">Crear Consulta</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  )
}