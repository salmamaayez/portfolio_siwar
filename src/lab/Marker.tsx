import type { Shape } from './math'

/** Data marker. `r` ≈ half-size; 2px surface ring separates overlapping marks. */
export function Marker({ shape, x, y, r = 4.5, fill, ring = '#191327' }: { shape: Shape; x: number; y: number; r?: number; fill: string; ring?: string }) {
  const common = { fill, stroke: ring, strokeWidth: 1.5, paintOrder: 'stroke' as const }
  switch (shape) {
    case 'square':
      return <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} rx={1.2} {...common} />
    case 'triangle':
      return <path d={`M${x},${y - r * 1.1} L${x + r * 1.05},${y + r * 0.8} L${x - r * 1.05},${y + r * 0.8} Z`} strokeLinejoin="round" {...common} />
    case 'diamond':
      return <path d={`M${x},${y - r * 1.15} L${x + r * 1.15},${y} L${x},${y + r * 1.15} L${x - r * 1.15},${y} Z`} strokeLinejoin="round" {...common} />
    default:
      return <circle cx={x} cy={y} r={r} {...common} />
  }
}

export function LegendSwatch({ shape, color }: { shape: Shape; color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <Marker shape={shape} x={7} y={7} r={4.5} fill={color} ring="transparent" />
    </svg>
  )
}
