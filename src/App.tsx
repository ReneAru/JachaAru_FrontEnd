import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import NewConsultationPage from './pages/NewConsultationPage'
import MyConsultationsPage from './pages/MyConsultationsPage'
import ConsultationDetailPage from './pages/ConsultationDetailPage'
import CatalogPage from './pages/CatalogPage'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/consultations/new" element={<NewConsultationPage />} />
      <Route path="/consultations" element={<MyConsultationsPage />} />
      <Route path="/consultations/:id" element={<ConsultationDetailPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  )
}

export default App