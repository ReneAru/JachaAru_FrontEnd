import { Suspense } from 'react'
import type { ReactNode } from 'react'
import PublicHeader from '../components/PublicHeader'
import Loading from '../components/Loading'
import { useAuth } from '../hooks/useAuth'
import DashboardLayout from './DashboardLayout'

interface PublicLayoutProps {
  children: ReactNode
}

/** Páginas abiertas al público: con sesión iniciada se muestran dentro del panel. */
export default function PublicLayout({ children }: PublicLayoutProps) {
  const { user } = useAuth()
  const contenido = <Suspense fallback={<Loading />}>{children}</Suspense>

  if (user) return <DashboardLayout>{contenido}</DashboardLayout>

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8">{contenido}</main>
    </div>
  )
}
