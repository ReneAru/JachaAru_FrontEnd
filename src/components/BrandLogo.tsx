interface BrandLogoProps {
  className?: string
}

export default function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <span className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      <img src="/logo-aru.png" alt="Fundación ARU" className="h-8 sm:h-10 w-auto" />
      <span className="hidden lg:inline whitespace-nowrap border-l border-aru-gris-200 pl-3 font-bold text-lg xl:text-xl text-primary leading-tight">
        Jacha Aru Consultas
      </span>
    </span>
  )
}
