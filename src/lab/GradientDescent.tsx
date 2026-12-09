import { Play, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { gaussian, mulberry32 } from './math'

const EPOCHS = 80
const N = 46
const RATES = [
  { v: 0.02, label: 'Slow · 0.02' },
  { v: 0.08, label: 'Balanced · 0.08' },
  { v: 0.3, label: 'Fast · 0.3' },
]

function makeData() {
  const rnd = mulberry32(42)
  return Array.from({ length: N }, () => {
    const x = rnd() * 10
    return { x, y: 1.8 * x + 4 + gaussian(rnd) * 2.4 }
  })
}

/** Batch gradient descent on y = w·x + b with x scaled to [0,1]. */
function train(data: { x: number; y: number }[], lr: number) {
  let w = 0
  let b = 0
  const hist: { w: number; b: number; mse: number }[] = []
  for (let e = 0; e <= EPOCHS; e++) {
    let gw = 0
    let gb = 0
    let mse = 0
    for (const p of data) {
      const xs = p.x / 10
      const err = w * xs + b - p.y
      mse += err * err
      gw += err * xs
      gb += err
    }
    mse /= data.length
    hist.push({ w, b, mse })
    w -= (lr * 2 * gw) / data.length
    b -= (lr * 2 * gb) / data.length
  }
  return hist
}

// chart geometry
const FW = 260
const FH = 300
const LW = 300
const LH = 300
const M = { l: 34, r: 10, t: 10, b: 24 }

export function GradientDescent({ reduced }: { reduced: boolean }) {
  const data = useMemo(makeData, [])
  const [lr, setLr] = useState(0.08)
  const hist = useMemo(() => train(data, lr), [data, lr])
  const [epoch, setEpoch] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [hoverE, setHoverE] = useState<number | null>(null)
  const started = useRef(false)
  const wrap = useRef<HTMLDivElement>(null)

  // autoplay first time it scrolls into view
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        setPlaying(true)
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    if (reduced) {
      setEpoch(EPOCHS)
      setPlaying(false)
      return
    }
    if (epoch >= EPOCHS) {
      setPlaying(false)
      return
    }
    const id = setTimeout(() => setEpoch((e) => e + 1), 45)
    return () => clearTimeout(id)
  }, [playing, epoch, reduced])

  const cur = hist[epoch]
  const maxMse = hist[0].mse
  const fx = (x: number) => M.l + (x / 10) * (FW - M.l - M.r)
  const fy = (y: number) => FH - M.b - (y / 26) * (FH - M.t - M.b)
  const lx = (e: number) => M.l + (e / EPOCHS) * (LW - M.l - M.r)
  const ly = (m: number) => LH - M.b - (Math.min(m, maxMse) / maxMse) * (LH - M.t - M.b)

  const shown = hist.slice(0, epoch + 1)
  const path = shown.map((h, i) => `${i ? 'L' : 'M'}${lx(i).toFixed(1)},${ly(h.mse).toFixed(1)}`).join('')
  const area = shown.length > 1 ? `${path}L${lx(epoch)},${LH - M.b}L${lx(0)},${LH - M.b}Z` : ''
  const hv = hoverE !== null && hoverE <= epoch ? hoverE : null

  const restart = (rate = lr) => {
    setLr(rate)
    setEpoch(0)
    setPlaying(true)
  }

  const onLossMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * LW
    const ep = Math.round(((x - M.l) / (LW - M.l - M.r)) * EPOCHS)
    setHoverE(Math.max(0, Math.min(EPOCHS, ep)))
  }

  const axisText = 'fill-faint font-mono text-[9px]'

  return (
    <div ref={wrap} className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Supervised learning</p>
          <h3 className="mt-2 font-display text-2xl">Gradient descent</h3>
          <p className="mt-1 text-sm text-muted">A linear model learns its line step by step, as the error falls.</p>
        </div>
        <div role="radiogroup" aria-label="Learning rate" className="flex flex-wrap rounded-full border border-pearl/10 p-1">
          {RATES.map((r) => (
            <button
              key={r.v}
              type="button"
              role="radio"
              aria-checked={lr === r.v}
              onClick={() => restart(r.v)}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${lr === r.v ? 'bg-gradient-to-r from-blush to-lavender text-ink' : 'text-muted hover:text-pearl'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid items-start gap-4 sm:grid-cols-[1fr_1.15fr]">
        {/* model fit */}
        <figure className="rounded-2xl border border-pearl/8 bg-ink/40 p-3">
          <figcaption className="mb-1 flex items-center justify-between text-xs">
            <span className="text-pearl/85">Model fit</span>
            <span className="font-mono tabular-nums text-muted">
              ŷ = {(cur.w / 10).toFixed(2)}x + {cur.b.toFixed(2)}
            </span>
          </figcaption>
          <svg viewBox={`0 0 ${FW} ${FH}`} className="h-auto w-full" role="img" aria-label={`Regression line at epoch ${epoch}: slope ${(cur.w / 10).toFixed(2)}, intercept ${cur.b.toFixed(2)}`}>
            {[0, 10, 20].map((t) => (
              <g key={t}>
                <line x1={M.l} x2={FW - M.r} y1={fy(t)} y2={fy(t)} stroke="#C7B6F2" strokeOpacity={0.07} />
                <text x={M.l - 6} y={fy(t) + 3} textAnchor="end" className={axisText}>{t}</text>
              </g>
            ))}
            {[0, 5, 10].map((t) => (
              <text key={t} x={fx(t)} y={FH - 8} textAnchor="middle" className={axisText}>{t}</text>
            ))}
            {data.map((p, i) => (
              <circle key={i} cx={fx(p.x)} cy={fy(p.y)} r={3.4} fill="#E8709F" stroke="#191327" strokeWidth={1.5} paintOrder="stroke" />
            ))}
            <line
              x1={fx(0)}
              y1={fy(cur.b)}
              x2={fx(10)}
              y2={fy(cur.w + cur.b)}
              stroke="#C7B6F2"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        </figure>

        {/* loss curve */}
        <figure className="relative rounded-2xl border border-pearl/8 bg-ink/40 p-3">
          <figcaption className="mb-1 flex items-center justify-between text-xs">
            <span className="text-pearl/85">Training loss (MSE) per epoch</span>
            <span className="font-mono tabular-nums text-muted">
              epoch {epoch}/{EPOCHS}
            </span>
          </figcaption>
          <svg
            viewBox={`0 0 ${LW} ${LH}`}
            className="h-auto w-full touch-none"
            onPointerMove={onLossMove}
            onPointerLeave={() => setHoverE(null)}
            role="img"
            aria-label={`Loss decreasing from ${hist[0].mse.toFixed(1)} to ${cur.mse.toFixed(1)} after ${epoch} epochs`}
          >
            <defs>
              <linearGradient id="lossfill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#E8709F" stopOpacity="0.22" />
                <stop offset="1" stopColor="#E8709F" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={M.l} x2={LW - M.r} y1={ly(maxMse * f)} y2={ly(maxMse * f)} stroke="#C7B6F2" strokeOpacity={0.07} />
                <text x={M.l - 6} y={ly(maxMse * f) + 3} textAnchor="end" className={axisText}>
                  {Math.round(maxMse * f)}
                </text>
              </g>
            ))}
            {[0, 40, 80].map((t) => (
              <text key={t} x={lx(t)} y={LH - 8} textAnchor="middle" className={axisText}>{t}</text>
            ))}
            {area && <path d={area} fill="url(#lossfill)" />}
            <path d={path} fill="none" stroke="#E8709F" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={lx(epoch)} cy={ly(cur.mse)} r={4} fill="#E8709F" stroke="#191327" strokeWidth={2} />
            {hv !== null && (
              <g>
                <line x1={lx(hv)} x2={lx(hv)} y1={M.t} y2={LH - M.b} stroke="#FFF9FC" strokeOpacity={0.35} strokeDasharray="3 3" />
                <circle cx={lx(hv)} cy={ly(hist[hv].mse)} r={5} fill="#E8709F" stroke="#FFF9FC" strokeWidth={1.5} />
              </g>
            )}
            {/* full-height hit area */}
            <rect x={M.l} y={0} width={LW - M.l - M.r} height={LH} fill="transparent" />
          </svg>
          {hv !== null && (
            <div
              className="pointer-events-none absolute top-10 z-10 -translate-x-1/2 rounded-xl border border-pearl/10 bg-ink-3/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
              style={{ left: `calc(12px + (100% - 24px) * ${(lx(hv) / LW).toFixed(4)})` }}
            >
              <p className="text-pearl">Epoch {hv}</p>
              <p className="font-mono tabular-nums text-muted">MSE {hist[hv].mse.toFixed(2)}</p>
            </div>
          )}
        </figure>
      </div>

      <div className="mt-auto flex pt-4 flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => restart()}
          className="inline-flex items-center gap-1.5 rounded-full border border-pearl/10 bg-pearl/5 px-3 py-1.5 text-xs font-medium transition hover:border-blush/40 hover:bg-blush/10"
        >
          {epoch >= EPOCHS ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {epoch >= EPOCHS ? 'Train again' : 'Restart training'}
        </button>
        <p className="font-mono text-[11px] tabular-nums text-muted" aria-live="polite">
          MSE {cur.mse.toFixed(2)} · {((1 - cur.mse / maxMse) * 100).toFixed(0)}% error reduced
        </p>
      </div>
    </div>
  )
}
