import { useEffect, useRef, useState } from 'react'

export interface LinePoint {
  x: number
  y: number
  label?: string
}

interface LineChartProps {
  data: LinePoint[]
  /** Unidad del eje y (se muestra en tooltips). */
  unidad?: string | null
  height?: number
  ariaLabel: string
  className?: string
}

const fmt = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 })

/** Valores "redondos" para los ticks del eje y. */
function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    const pad = Math.abs(min) * 0.1 || 1
    min -= pad
    max += pad
  }
  const span = max - min
  const raw = span / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const norm = raw / mag
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = start; v <= end + step / 2; v += step) ticks.push(Number(v.toFixed(10)))
  return ticks
}

/**
 * Gráfico de líneas SVG hecho a mano: x = año, y = valor.
 * Responsivo (mide el ancho del contenedor), usa el color primario vía currentColor.
 */
export default function LineChart({ data, unidad, height = 300, ariaLabel, className = '' }: LineChartProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setWidth(Math.max(260, Math.round(el.clientWidth)))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const puntos = [...data].sort((a, b) => a.x - b.x)
  if (puntos.length === 0) {
    return <div ref={ref} className={className} />
  }

  const compact = width < 480
  const m = { top: 16, right: 16, bottom: 32, left: compact ? 44 : 56 }
  const iw = width - m.left - m.right
  const ih = height - m.top - m.bottom

  const ys = puntos.map((p) => p.y)
  const yTicks = niceTicks(Math.min(...ys), Math.max(...ys))
  const yMin = yTicks[0]
  const yMax = yTicks[yTicks.length - 1]
  const xMin = puntos[0].x
  const xMax = puntos[puntos.length - 1].x

  const sx = (x: number) => (xMax === xMin ? iw / 2 : ((x - xMin) / (xMax - xMin)) * iw)
  const sy = (y: number) => ih - ((y - yMin) / (yMax - yMin || 1)) * ih

  // Ticks de x: años enteros, espaciados según el ancho disponible.
  const years = puntos.map((p) => p.x)
  const maxXTicks = Math.max(2, Math.floor(iw / (compact ? 44 : 56)))
  const stepX = Math.max(1, Math.ceil(years.length / maxXTicks))
  const xTicks = years.filter((_, i) => i % stepX === 0 || i === years.length - 1)

  const path = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const sufijo = unidad ? ` ${unidad}` : ''
  const activo = hover !== null ? puntos[hover] : null

  return (
    <div ref={ref} className={`relative w-full text-primary ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        className="block max-w-full"
        onMouseLeave={() => setHover(null)}
      >
        <g transform={`translate(${m.left},${m.top})`}>
          {yTicks.map((t) => (
            <g key={`y-${t}`} transform={`translate(0,${sy(t)})`}>
              <line x1={0} x2={iw} stroke="#e9e9e7" strokeWidth={1} />
              <text x={-8} dy="0.32em" textAnchor="end" className="fill-gray-500" fontSize={11}>
                {fmt.format(t)}
              </text>
            </g>
          ))}
          <line x1={0} x2={iw} y1={ih} y2={ih} stroke="#b0b0ac" strokeWidth={1} />
          {xTicks.map((t) => (
            <text key={`x-${t}`} x={sx(t)} y={ih + 20} textAnchor="middle" className="fill-gray-500" fontSize={11}>
              {t}
            </text>
          ))}

          {activo && (
            <line x1={sx(activo.x)} x2={sx(activo.x)} y1={0} y2={ih} stroke="#b0b0ac" strokeDasharray="3 3" />
          )}

          <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {puntos.map((p, i) => (
            <g key={p.x} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
              <title>{`${p.x}: ${fmt.format(p.y)}${sufijo}${p.label ? ` · ${p.label}` : ''}`}</title>
              {/* Área de captura mayor que la marca. */}
              <circle cx={sx(p.x)} cy={sy(p.y)} r={12} fill="transparent" />
              <circle
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={hover === i ? 6 : 4}
                fill="currentColor"
                stroke="#ffffff"
                strokeWidth={2}
              />
            </g>
          ))}
        </g>
      </svg>
      {activo && (
        <div
          className="pointer-events-none absolute rounded-md bg-white px-2 py-1 text-xs text-gray-800 shadow-md border border-gray-200 whitespace-nowrap"
          style={{
            left: Math.min(Math.max(m.left + sx(activo.x), 60), width - 60),
            top: m.top + sy(activo.y) - 40,
            transform: 'translateX(-50%)',
          }}
        >
          <span className="font-semibold">{activo.x}</span>: {fmt.format(activo.y)}
          {sufijo}
        </div>
      )}
    </div>
  )
}
