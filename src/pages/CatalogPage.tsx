import { Card, CardBody, CardFooter, Button, Input, Tabs, Tab, Chip } from '@heroui/react'
import DashboardLayout from '../layouts/DashboardLayout'

export default function CatalogPage() {
  const categories = [
    { icon: '💼', name: 'Economía', desc: 'Indicadores económicos, comercio, finanzas y desarrollo', themes: 12, indicators: 45 },
    { icon: '🏥', name: 'Salud', desc: 'Salud pública, mortalidad, morbilidad y servicios de salud', themes: 8, indicators: 32 },
    { icon: '🎓', name: 'Educación', desc: 'Nivel educativo, alfabetización, acceso y calidad educativa', themes: 15, indicators: 67 },
    { icon: '💼', name: 'Empleo', desc: 'Mercado laboral, desempleo, empleo formal e informal', themes: 10, indicators: 38 },
    { icon: '👨‍👩‍👧', name: 'Demografía', desc: 'Población, crecimiento demográfico, migraciones', themes: 7, indicators: 28 },
    { icon: '🏘️', name: 'Vivienda', desc: 'Acceso a vivienda, servicios básicos, infraestructura', themes: 6, indicators: 24 },
  ]

  const popularIndicators = [
    { name: 'Tasa de Desempleo', category: 'Empleo', desc: 'Porcentaje de la población económicamente activa que se encuentra sin empleo', years: '2020-2024', level: 'Nacional/Regional' },
    { name: 'Tasa de Alfabetización', category: 'Educación', desc: 'Porcentaje de personas mayores de 15 años que saben leer y escribir', years: '2015-2024', level: 'Por edad/género' },
    { name: 'PIB per cápita', category: 'Economía', desc: 'Producto Interno Bruto dividido por el número de habitantes', years: '2010-2024', level: 'Departamental' },
    { name: 'Índice de Pobreza', category: 'Economía', desc: 'Porcentaje de población bajo la línea de pobreza', years: '2015-2024', level: 'Urbano/Rural' },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Catálogo de Datos</h1>
          <p className="text-sm sm:text-base text-gray-600">
            Explora los datos, categorías e indicadores disponibles en nuestra plataforma
          </p>
        </div>

        <Card>
          <CardBody className="p-3 sm:p-4">
            <Input
              placeholder="Buscar en todo el catálogo..."
              size="md"
              className="sm:size-lg"
              startContent={<span>🔍</span>}
            />
          </CardBody>
        </Card>

        <Tabs aria-label="Catalog tabs" className="overflow-x-auto">
          <Tab key="categories" title="Categorías" />
          <Tab key="indicators" title="Indicadores" />
          <Tab key="sources" title="Fuentes de Datos" />
        </Tabs>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {categories.map((category, idx) => (
            <Card key={idx}>
              <CardBody className="p-4 sm:p-6">
                <div className="text-5xl sm:text-6xl text-center mb-3 sm:mb-4">{category.icon}</div>
                <h3 className="text-lg sm:text-xl font-bold mb-2">{category.name}</h3>
                <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">{category.desc}</p>
                <div className="flex gap-2 flex-wrap">
                  <Chip size="sm" color="primary" variant="flat">{category.themes} Temas</Chip>
                  <Chip size="sm" variant="flat">{category.indicators} Indicadores</Chip>
                </div>
              </CardBody>
              <CardFooter>
                <Button color="primary" className="w-full" size="sm">
                  Explorar
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Indicadores Populares</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {popularIndicators.map((indicator, idx) => (
              <Card key={idx}>
                <CardBody className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                    <h4 className="text-base sm:text-lg font-semibold">{indicator.name}</h4>
                    <Chip size="sm" color="primary" variant="flat">{indicator.category}</Chip>
                  </div>
                  <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">{indicator.desc}</p>
                  <div className="flex gap-2 flex-wrap">
                    <Chip size="sm" variant="flat" className="text-xs">{indicator.years}</Chip>
                    <Chip size="sm" variant="flat" className="text-xs">{indicator.level}</Chip>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}