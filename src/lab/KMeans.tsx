import { Pause, Play, RotateCcw, Shuffle, StepForward, Table2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LegendSwatch, Marker } from './Marker'
import { gaussian, mulberry32, SERIES, SHAPES } from './math'

type P = { x: number; y: number }
const W = 420
const H = 300
const PAD = 14

function makeData(seed: number): P[] {
  const rnd = mulberry32(seed)
  const centers = Array.from({ length: 4 }, () => ({ x: 70 + rnd() * (W - 140), y: 60 + rnd() * (H - 120) }))
  const pts: P[] = []
  centers.forEach((c) => {
    const n = 26 + Math.floor(rnd() * 10)
    const s = 18 + rnd() * 16
    for (let i = 0; i < n; i++)
      pts.push({
        x: Math.min(W - PAD, Math.max(PAD, c.x + gaussian(rnd) * s)),
        y: Math.min(H - PAD, Math.max(PAD, c.y + gaussian(rnd) * s)),
      })
  })
  return pts
}

function initCentroids(pts: P[], k: number, seed: number): P[] {
  // k-means++ style seeding (deterministic per seed)
  const rnd = mulberry32(seed * 7 + k)
  const cs: P[] = [pts[Math.floor(rnd() * pts.length)]]
  while (cs.length < k) {
    const d = pts.map((p) => Math.min(...cs.map((c) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2)))
    const sum = d.reduce((a, b) => a + b, 0)
    let r = rnd() * sum
    let idx = 0
    for (; idx < d.length - 1; idx++) {
      r -= d[idx]
      if (r <= 0) break
    }
    cs.push(pts[idx])
  }
  return cs.map((c) => ({ ...c }))
}

const assign = (pts: P[], cs: P[]) =>
  pts.map((p) => {
    let best = 0
    let bd = Infinity
    cs.forEach((c, i) => {
      const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2
      if (d < bd) {
        bd = d
        best = i
      }
    })
    return best
  })

const update = (pts: P[], a: number[], cs: P[]) =>
  cs.map((c, i) => {
    const mine = pts.filter((_, j) => a[j] === i)
    if (!mine.length) return c
    return { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length }
  })

export function KMeans({ reduced }: { reduced: boolean }) {
  const [seed, setSeed] = useState(7)
  const [k, setK] = useState(3)
  const [pts, setPts] = useState<P[]>(() => makeData(7))
  const [cs, setCs] = useState<P[]>(() => initCentroids(makeData(7), 3, 7))
  const [labels, setLabels] = useState<number[] | null>(null)
  const [iter, setIter] = useState(0)
  const [running, setRunning] = useState(false)
  const [converged, setConverged] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const reset = useCallback(
    (nextPts = pts, nextK = k, nextSeed = seed) => {
      setRunning(false)
      setLabels(null)
      setIter(0)
      setConverged(false)
      setCs(initCentroids(nextPts, nextK, nextSeed))
    },
    [pts, k, seed],
  )

  const step = useCallback(() => {
    const a = assign(pts, cs)
    const next = update(pts, a, cs)
    const moved = next.reduce((m, c, i) => Math.max(m, Math.hypot(c.x - cs[i].x, c.y - cs[i].y)), 0)
    setLabels(a)
    setCs(next)
    setIter((i) => i + 1)
    if (moved < 0.05) {
      setConverged(true)
      setRunning(false)
    }
  }, [pts, cs])

  useEffect(() => {
    if (!running) return
    if (reduced) {
      // jump straight to convergence
      let c = cs
      let a = assign(pts, c)
      for (let i = 0; i < 50; i++) {
        c = update(pts, a, c)
        a = assign(pts, c)
      }
      setCs(c)
      setLabels(a)
      setIter((n) => n + 50)
      setConverged(true)
      setRunning(false)
      return
    }
    const id = setTimeout(step, 650)
    return () => clearTimeout(id)
  }, [running, step, reduced, cs, pts])

  const counts = useMemo(() => SERIES.slice(0, k).map((_, i) => (labels ? labels.filter((l) => l === i).length : 0)), [labels, k])
  const inertia = useMemo(
    () => (labels ? Math.round(pts.reduce((s, p, i) => s + (p.x - cs[labels[i]].x) ** 2 + (p.y - cs[labels[i]].y) ** 2, 0)) : null),
    [labels, pts, cs],
  )

  const addPoint = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const p = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
    const next = [...pts, p]
    setPts(next)
    if (labels) setLabels(assign(next, cs))
    setConverged(false)
  }

  const hp = hover !== null ? pts[hover] : null
  const btn = 'inline-flex items-center gap-1.5 rounded-full border border-pearl/10 bg-pearl/5 px-3 py-1.5 text-xs font-medium text-pearl transition hover:border-blush/40 hover:bg-blush/10 disabled:opacity-40'

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Unsupervised learning</p>
          <h3 className="mt-2 font-display text-2xl">K-means clustering</h3>
          <p className="mt-1 text-sm text-muted">Click the plot to add data points, then let the algorithm find the groups.</p>
        </div>
        <div role="radiogroup" aria-label="Number of clusters" className="flex rounded-full border border-pearl/10 p-1">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={k === n}
              onClick={() => {
                setK(n)
                reset(pts, n)
              }}
              className={`rounded-full px-3 py-1 font-mono text-xs transition ${k === n ? 'bg-gradient-to-r from-blush to-lavender text-ink' : 'text-muted hover:text-pearl'}`}
            >
              k={n}
            </button>
          ))}
        </div>
      </div>

      {/* legend (≥2 series → always present; shape + color, never color alone) */}
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-label="Clusters legend">
        {SERIES.slice(0, k).map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <LegendSwatch shape={SHAPES[i]} color={c} />
            <span className="text-pearl/85">Cluster {i + 1}</span>
            <span className="font-mono tabular-nums">{labels ? `· ${counts[i]}` : ''}</span>
          </li>
        ))}
        {!labels && <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-faint" />Unassigned</li>}
      </ul>

      <div className="relative mt-3 flex-1">
        {table ? (
          <div className="h-full overflow-auto rounded-2xl border border-pearl/8 bg-ink/40">
            <table className="w-full text-left text-xs">
              <caption className="sr-only">Cluster centroids and sizes</caption>
              <thead className="font-mono uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 font-normal">Cluster</th>
                  <th className="px-4 py-3 font-normal">Centroid x</th>
                  <th className="px-4 py-3 font-normal">Centroid y</th>
                  <th className="px-4 py-3 font-normal">Points</th>
                </tr>
              </thead>
              <tbody className="tabular-nums text-pearl/90">
                {cs.map((c, i) => (
                  <tr key={i} className="border-t border-pearl/5">
                    <td className="flex items-center gap-2 px-4 py-2.5"><LegendSwatch shape={SHAPES[i]} color={SERIES[i]} />Cluster {i + 1}</td>
                    <td className="px-4 py-2.5">{c.x.toFixed(1)}</td>
                    <td className="px-4 py-2.5">{(H - c.y).toFixed(1)}</td>
                    <td className="px-4 py-2.5">{labels ? counts[i] : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full touch-manipulation rounded-2xl border border-pearl/8 bg-ink/40"
            onClick={addPoint}
            role="img"
            aria-label={`Scatter plot of ${pts.length} points grouped into ${k} clusters${converged ? ', converged' : ''}`}
            data-cursor="link"
          >
            {/* recessive grid */}
            {Array.from({ length: 7 }, (_, i) => (
              <line key={`v${i}`} x1={(i + 1) * (W / 8)} x2={(i + 1) * (W / 8)} y1={0} y2={H} stroke="#C7B6F2" strokeOpacity={0.06} />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line key={`h${i}`} y1={(i + 1) * (H / 6)} y2={(i + 1) * (H / 6)} x1={0} x2={W} stroke="#C7B6F2" strokeOpacity={0.06} />
            ))}
            {/* links point → centroid */}
            {labels &&
              pts.map((p, i) => (
                <line key={`l${i}`} x1={p.x} y1={p.y} x2={cs[labels[i]].x} y2={cs[labels[i]].y} stroke={SERIES[labels[i]]} strokeOpacity={0.12} strokeWidth={1} />
              ))}
            {pts.map((p, i) => {
              const l = labels?.[i]
              return (
                <g
                  key={i}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover((h) => (h === i ? null : h))}
                  style={{ transition: 'opacity .3s' }}
                  opacity={hover !== null && labels && labels[hover] !== l ? 0.35 : 1}
                >
                  <circle cx={p.x} cy={p.y} r={9} fill="transparent" />
                  <Marker shape={l === undefined ? 'circle' : SHAPES[l]} x={p.x} y={p.y} r={hover === i ? 5.5 : 4} fill={l === undefined ? '#8A7E9E' : SERIES[l]} />
                </g>
              )
            })}
            {/* centroids */}
            {cs.map((c, i) => (
              <g key={`c${i}`} style={{ transform: `translate(${c.x}px, ${c.y}px)`, transition: reduced ? undefined : 'transform .6s cubic-bezier(.22,1,.36,1)' }}>
                <circle r={13} fill="#191327" fillOpacity={0.7} stroke={SERIES[i]} strokeWidth={2} />
                <circle r={3} fill="#FFF9FC" />
                <text y={-19} textAnchor="middle" fontSize={10} fontFamily="Plus Jakarta Sans, sans-serif" fill="#FFF9FC">
                  C{i + 1}
                </text>
              </g>
            ))}
          </svg>
        )}

        {/* tooltip */}
        {!table && hp && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-xl border border-pearl/10 bg-ink-3/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
            style={{ left: `${(hp.x / W) * 100}%`, top: `${(hp.y / H) * 100}%` }}
          >
            <p className="flex items-center gap-1.5 text-pearl">
              {labels ? (
                <>
                  <LegendSwatch shape={SHAPES[labels[hover!]]} color={SERIES[labels[hover!]]} />
                  Cluster {labels[hover!] + 1}
                </>
              ) : (
                'Unassigned'
              )}
            </p>
            <p className="mt-0.5 font-mono tabular-nums text-muted">
              x {hp.x.toFixed(1)} · y {(H - hp.y).toFixed(1)}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => setRunning((r) => !r)} disabled={converged}>
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Run'}
          </button>
          <button type="button" className={btn} onClick={step} disabled={running || converged}>
            <StepForward className="h-3.5 w-3.5" /> Step
          </button>
          <button type="button" className={btn} onClick={() => reset()}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => {
              const s = seed + 1
              const d = makeData(s)
              setSeed(s)
              setPts(d)
              reset(d, k, s)
            }}
          >
            <Shuffle className="h-3.5 w-3.5" /> New data
          </button>
          <button type="button" className={btn} onClick={() => setTable((t) => !t)} aria-pressed={table}>
            <Table2 className="h-3.5 w-3.5" /> {table ? 'Plot' : 'Table'}
          </button>
        </div>
        <p className="font-mono text-[11px] tabular-nums text-muted" aria-live="polite">
          iter {iter} · inertia {inertia ?? '—'}
          {converged && <span className="ml-2 text-blush">✓ converged</span>}
        </p>
      </div>
    </div>
  )
}
