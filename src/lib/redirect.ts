import type { Location } from 'react-router-dom'

/** Destino tras iniciar sesión: la ruta protegida que se intentó abrir, o el panel. */
export function destinoDesde(state: unknown): string {
  const from = (state as { from?: Location } | null)?.from
  return from ? `${from.pathname}${from.search ?? ''}` : '/dashboard'
}
