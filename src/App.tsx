import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/ProtectedRoute'
import Loading from './components/Loading'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import AsistenteWidget from './components/AsistenteWidget'

// Páginas cargadas bajo demanda para aligerar el bundle inicial.
const EstadisticasPage = lazy(() => import('./pages/EstadisticasPage'))
const InvestigadoresPage = lazy(() => import('./pages/InvestigadoresPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const NewConsultationPage = lazy(() => import('./pages/NewConsultationPage'))
const MyConsultationsPage = lazy(() => import('./pages/MyConsultationsPage'))
const ConsultationDetailPage = lazy(() => import('./pages/ConsultationDetailPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))

function PrivateLayout() {
  return (
    <DashboardLayout>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </DashboardLayout>
  )
}

function App() {
  return (
    <>
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/estadisticas"
          element={
            <PublicLayout>
              <EstadisticasPage />
            </PublicLayout>
          }
        />
        <Route
          path="/investigadores"
          element={
            <PublicLayout>
              <InvestigadoresPage />
            </PublicLayout>
          }
        />
        <Route path="/catalog" element={<Navigate to="/estadisticas" replace />} />

        {/* Privadas: cualquier usuario autenticado */}
        <Route element={<ProtectedRoute />}>
          <Route element={<PrivateLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/consultations" element={<MyConsultationsPage />} />
            <Route path="/consultations/new" element={<NewConsultationPage />} />
            <Route path="/consultations/:tipo/:id" element={<ConsultationDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {/* Chat del asistente de IA, visible en todas las pantallas. */}
      <AsistenteWidget />
    </>
  )
}

export default App
