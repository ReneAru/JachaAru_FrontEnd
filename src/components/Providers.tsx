import type { ReactNode } from 'react'
import { HeroUIProvider } from '@heroui/react'
import { useHref, useNavigate } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'

// Los <Link href> de HeroUI navegan con react-router en lugar de recargar la página.
export default function Providers({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <HeroUIProvider navigate={navigate} useHref={useHref}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </HeroUIProvider>
  )
}
