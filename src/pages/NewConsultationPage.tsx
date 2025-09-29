import { Card, CardBody, Button, Select, SelectItem, Input, Checkbox } from '@heroui/react'
import DashboardLayout from '../layouts/DashboardLayout'

export default function NewConsultationPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">Crear Nueva Consulta</h1>

        {/* Wizard Steps */}
        <div className="flex items-center justify-between mb-8">
          {['Tipo', 'Categoría', 'Filtros', 'Fechas', 'Revisar'].map((step, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                idx === 0 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                {idx + 1}
              </div>
              <span className="text-sm mt-2">{step}</span>
            </div>
          ))}
        </div>

        {/* Step 1: Type Selection */}
        <Card>
          <CardBody className="p-8">
            <h2 className="text-2xl font-bold mb-6">Paso 1: Selecciona el Tipo de Consulta</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

            <div className="flex justify-between">
              <Button variant="bordered">Cancelar</Button>
              <Button color="primary">Siguiente Paso →</Button>
            </div>
          </CardBody>
        </Card>

        {/* Configuration Form */}
        <Card>
          <CardBody className="p-8">
            <h2 className="text-2xl font-bold mb-6">Configurar Filtros</h2>

            <form className="space-y-4">
              <Select label="Categoría *" variant="bordered" placeholder="Seleccionar categoría...">
                <SelectItem key="economia" value="economia">Economía</SelectItem>
                <SelectItem key="salud" value="salud">Salud</SelectItem>
                <SelectItem key="educacion" value="educacion">Educación</SelectItem>
                <SelectItem key="empleo" value="empleo">Empleo</SelectItem>
              </Select>

              <Select label="Tema *" variant="bordered" placeholder="Seleccionar tema...">
                <SelectItem key="mercado" value="mercado">Mercado Laboral</SelectItem>
                <SelectItem key="ingresos" value="ingresos">Ingresos y Salarios</SelectItem>
                <SelectItem key="pobreza" value="pobreza">Pobreza</SelectItem>
              </Select>

              <Select
                label="Indicadores * (múltiple)"
                variant="bordered"
                placeholder="Seleccionar indicadores..."
                selectionMode="multiple"
              >
                <SelectItem key="desempleo" value="desempleo">Tasa de Desempleo</SelectItem>
                <SelectItem key="empleo" value="empleo">Tasa de Empleo</SelectItem>
                <SelectItem key="pea" value="pea">Población Económicamente Activa</SelectItem>
                <SelectItem key="salario" value="salario">Salario Promedio</SelectItem>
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

              <div className="grid grid-cols-2 gap-4">
                <Input type="date" label="Fecha de Inicio *" variant="bordered" />
                <Input type="date" label="Fecha de Fin" variant="bordered" />
              </div>

              <div className="flex justify-between mt-8">
                <Button variant="bordered">← Anterior</Button>
                <Button color="primary">Crear Consulta</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  )
}