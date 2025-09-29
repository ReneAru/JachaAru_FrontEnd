import { Card, CardBody, Button, Input, Avatar, Progress } from '@heroui/react'
import DashboardLayout from '../layouts/DashboardLayout'

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Mi Perfil</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6">Información Personal</h3>
                <form className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Nombres" defaultValue="Juan" variant="bordered" />
                    <Input label="Apellidos" defaultValue="Pérez" variant="bordered" />
                  </div>
                  <Input
                    type="email"
                    label="Correo Electrónico"
                    defaultValue="juan.perez@example.com"
                    variant="bordered"
                  />
                  <Button color="primary" className="w-full sm:w-auto">Guardar Cambios</Button>
                </form>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6">Cambiar Contraseña</h3>
                <form className="space-y-4">
                  <Input
                    type="password"
                    label="Contraseña Actual"
                    placeholder="••••••••"
                    variant="bordered"
                  />
                  <Input
                    type="password"
                    label="Nueva Contraseña"
                    placeholder="••••••••"
                    variant="bordered"
                  />
                  <Input
                    type="password"
                    label="Confirmar Nueva Contraseña"
                    placeholder="••••••••"
                    variant="bordered"
                  />
                  <Button color="primary" className="w-full sm:w-auto">Actualizar Contraseña</Button>
                </form>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6">Cuentas Vinculadas</h3>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-3 sm:p-4 bg-gray-100 rounded-lg">
                    <div className="flex gap-2 sm:gap-3 items-center">
                      <span className="text-xl sm:text-2xl">🔐</span>
                      <div>
                        <p className="text-sm sm:text-base font-semibold">Google</p>
                        <p className="text-xs sm:text-sm text-gray-600">No vinculado</p>
                      </div>
                    </div>
                    <Button variant="bordered" size="sm" className="w-full sm:w-auto">Vincular</Button>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-3 sm:p-4 bg-gray-100 rounded-lg">
                    <div className="flex gap-2 sm:gap-3 items-center">
                      <span className="text-xl sm:text-2xl">📱</span>
                      <div>
                        <p className="text-sm sm:text-base font-semibold">Telegram</p>
                        <p className="text-xs sm:text-sm text-gray-600">No vinculado</p>
                      </div>
                    </div>
                    <Button variant="bordered" size="sm" className="w-full sm:w-auto">Vincular</Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardBody className="text-center p-4 sm:p-6">
                <Avatar
                  name="Juan Pérez"
                  size="lg"
                  color="primary"
                  className="w-16 h-16 sm:w-20 sm:h-20 text-xl sm:text-2xl mx-auto mb-3 sm:mb-4"
                />
                <h3 className="text-lg sm:text-xl font-semibold">Juan Pérez</h3>
                <p className="text-gray-600 text-xs sm:text-sm">juan.perez@example.com</p>
                <p className="text-gray-500 text-xs mt-3 sm:mt-4">
                  Miembro desde Enero 2025
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="p-4 sm:p-6">
                <h4 className="font-semibold mb-4 sm:mb-6">Estadísticas</h4>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Total Consultas</span>
                      <span className="font-bold">24</span>
                    </div>
                    <Progress value={70} color="primary" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Completadas</span>
                      <span className="font-bold text-success">16</span>
                    </div>
                    <Progress value={67} color="success" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">En Progreso</span>
                      <span className="font-bold text-warning">8</span>
                    </div>
                    <Progress value={33} color="warning" />
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}