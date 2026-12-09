import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, BrainCircuit, CheckCircle2, Rocket, Sparkles, Wifi } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ease } from '../components/ui'

/**
 * The data-science lifecycle. Tools listed under each step are taken from
 * Siwar's CV toolset — no new tools are introduced here.
 */
const STEPS = [
  {
    id: 'collect',
    label: 'Collect',
    icon: Wifi,
    text: 'Data is born somewhere: sensors, devices, applications. Gathering it reliably is the first engineering challenge.',
    tools: ['ESP32', 'Arduino', 'Raspberry Pi'],
  },
  {
    id: 'clean',
    label: 'Clean',
    icon: Sparkles,
    text: 'Real data is messy. Handling missing values, outliers and formats turns raw records into something trustworthy.',
    tools: ['Python', 'Pandas', 'NumPy'],
  },
  {
    id: 'explore',
    label: 'Explore',
    icon: BarChart3,
    text: 'Statistics and visualisation reveal patterns, distributions and relationships before any model is trained.',
    tools: ['Matplotlib', 'Pandas', 'R'],
  },
  {
    id: 'model',
    label: 'Model',
    icon: BrainCircuit,
    text: 'Machine learning models learn from the data to predict, classify or group — predictive modelling at work.',
    tools: ['Scikit-learn', 'TensorFlow'],
  },
  {
    id: 'evaluate',
    label: 'Evaluate',
    icon: CheckCircle2,
    text: 'A model is only as good as its evaluation: metrics, validation and honest comparison against a baseline.',
    tools: ['Scikit-learn', 'Python'],
  },
  {
    id: 'deploy',
    label: 'Deploy',
    icon: Rocket,
    text: 'Insight becomes impact when it reaches people: inside an application, a service or a dashboard.',
    tools: ['Flutter', 'Node.js', 'Docker'],
  },
]

export function Pipeline({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto || reduced) return
    const id = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 2800)
    return () => clearInterval(id)
  }, [auto, reduced])

  const s = STEPS[active]
  const pct = (active / (STEPS.length - 1)) * 100

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">The pipeline</p>
          <h3 className="mt-2 font-display text-2xl md:text-3xl">From raw signal to real impact</h3>
        </div>
        <p className="font-mono text-xs text-muted">{auto && !reduced ? 'Auto-playing · tap a step to explore' : 'Tap a step to explore'}</p>
      </div>

      {/* track */}
      <div className="relative mt-10">
        <div aria-hidden className="absolute left-[8.33%] right-[8.33%] top-7 h-px bg-pearl/10" />
        <motion.div
          aria-hidden
          className="absolute left-[8.33%] top-7 h-px bg-gradient-to-r from-blush via-lavender to-purple"
          animate={{ width: `calc((100% - 16.66%) * ${pct / 100})` }}
          transition={{ duration: 0.8, ease }}
        />
        {/* flowing particles */}
        {!reduced && (
          <svg aria-hidden className="absolute left-[8.33%] right-[8.33%] top-[27px] h-[2px] w-[83.34%] overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 2">
            <line x1="0" y1="1" x2="100" y2="1" stroke="#F5B8D0" strokeWidth="2" strokeDasharray="0.6 6" className="animate-dash" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
        )}
        <ol className="relative grid grid-cols-6">
          {STEPS.map((st, i) => {
            const Icon = st.icon
            const on = i === active
            const done = i < active
            return (
              <li key={st.id} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    setActive(i)
                    setAuto(false)
                  }}
                  aria-pressed={on}
                  aria-label={`Step ${i + 1}: ${st.label}`}
                  className="group flex flex-col items-center gap-3"
                >
                  <motion.span
                    className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-500 ${on ? 'border-blush/70 bg-gradient-to-br from-blush/30 to-violet/30 text-pearl' : done ? 'border-lavender/30 bg-ink-2 text-lavender' : 'border-pearl/10 bg-ink-2 text-muted group-hover:text-pearl'}`}
                    animate={on ? { scale: 1.08 } : { scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                    {on && <span aria-hidden className="absolute inset-0 rounded-2xl shadow-[0_0_40px_-4px_#f5b8d0]" />}
                  </motion.span>
                  <span className={`hidden text-xs font-medium sm:block ${on ? 'text-pearl' : 'text-muted'}`}>{st.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={s.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.45, ease }}
          className="mt-8 grid gap-6 rounded-3xl border border-pearl/8 bg-ink/40 p-6 md:grid-cols-[auto_1fr_auto] md:items-center md:p-8"
          aria-live="polite"
        >
          <p className="font-display text-5xl font-semibold text-gradient md:text-6xl">
            {String(active + 1).padStart(2, '0')}
          </p>
          <div>
            <p className="font-display text-2xl">{s.label}</p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted md:text-base">{s.text}</p>
          </div>
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">From my toolkit</p>
            <ul className="flex flex-wrap gap-2">
              {s.tools.map((t) => (
                <li key={t} className="chip text-xs">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
