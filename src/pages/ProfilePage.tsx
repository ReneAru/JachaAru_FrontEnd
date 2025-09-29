import { Card, CardBody, Button, Input, Avatar, Progress } from '@heroui/react'
import DashboardLayout from '../layouts/DashboardLayout'

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">Mi Perfil</h1>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <Card>
              <CardBody>
                <h3 className="text-xl font-bold mb-6">Información Personal</h3>
                <form className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Nombres" defaultValue="Juan" variant="bordered" />
                    <Input label="Apellidos" defaultValue="Pérez" variant="bordered" />
                  </div>
                  <Input
                    type="email"
                    label="Correo Electrónico"
                    defaultValue="juan.perez@example.com"
                    variant="bordered"
                  />
                  <Button color="primary">Guardar Cambios</Button>
                </form>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="text-xl font-bold mb-6">Cambiar Contraseña</h3>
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
                  <Button color="primary">Actualizar Contraseña</Button>
                </form>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="text-xl font-bold mb-6">Cuentas Vinculadas</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg">
                    <div className="flex gap-3 items-center">
                      <span className="text-2xl">🔐</span>
                      <div>
                        <p className="font-semibold">Google</p>
                        <p className="text-sm text-gray-600">No vinculado</p>
                      </div>
                    </div>
                    <Button variant="bordered">Vincular</Button>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg">
                    <div className="flex gap-3 items-center">
                      <span className="text-2xl">📱</span>
                      <div>
                        <p className="font-semibold">Telegram</p>
                        <p className="text-sm text-gray-600">No vinculado</p>
                      </div>
                    </div>
                    <Button variant="bordered">Vincular</Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardBody className="text-center">
                <Avatar
                  name="Juan Pérez"
                  size="lg"
                  color="primary"
                  className="w-20 h-20 text-2xl mx-auto mb-4"
                />
                <h3 className="text-xl font-semibold">Juan Pérez</h3>
                <p className="text-gray-600 text-sm">juan.perez@example.com</p>
                <p className="text-gray-500 text-xs mt-4">
                  Miembro desde Enero 2025
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h4 className="font-semibold mb-6">Estadísticas</h4>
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