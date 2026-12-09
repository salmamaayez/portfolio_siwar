import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Reveal, Section, SectionHeading } from '../components/ui'
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useMedia'
import { GradientDescent } from '../lab/GradientDescent'
import { KMeans } from '../lab/KMeans'
import { Pipeline } from '../lab/Pipeline'

const NeuralNet = lazy(() => import('../three/NeuralNet'))

const FORMULAS = [
  'σ(z) = 1 / (1 + e⁻ᶻ)',
  'θ ← θ − η ∇L(θ)',
  'ŷ = argmax softmax(Wx + b)',
  'MSE = ¹⁄ₙ Σ (yᵢ − ŷᵢ)²',
  'P(A|B) = P(B|A)·P(A) / P(B)',
  'J = Σ ‖xᵢ − μₖ‖²',
  'H(p) = −Σ p log p',
  'ReLU(x) = max(0, x)',
]

function FormulaRibbon() {
  const row = [...FORMULAS, ...FORMULAS]
  return (
    <div aria-hidden className="relative -mx-5 overflow-hidden py-6 sm:-mx-8 lg:-mx-16 [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
      <motion.div
        className="flex w-max gap-12 whitespace-nowrap font-display text-2xl text-pearl/25 md:text-3xl"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
      >
        {row.map((f, i) => (
          <span key={i} className="flex items-center gap-12">
            {f}
            <span className="text-blush/40">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

const LAYER_LABELS = ['Input', 'Hidden', 'Hidden', 'Hidden', 'Output']

export function DataLab() {
  const reduced = usePrefersReducedMotion()
  const mobile = useIsMobile()
  const [burst, setBurst] = useState(0)

  return (
    <Section id="lab" label="The Data Lab" className="overflow-hidden">
      {/* ambient */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_30%,#000_20%,transparent_70%)]" />
        <div className="absolute left-1/2 top-40 h-[50rem] w-[50rem] -translate-x-1/2 rounded-full bg-violet/15 blur-[160px]" />
      </div>

      <SectionHeading
        index="03"
        eyebrow="The Data Lab"
        title="Where data becomes"
        accent="intelligence."
        intro="Data Science is the centre of my universe. This lab is a small, living window into how I think about it — signals flowing through a network, a pipeline that turns raw data into impact, and real algorithms running live in your browser."
        align="center"
      />

      {/* neural network stage */}
      <Reveal className="mt-16 md:mt-20">
        <div className="glass glow-border relative overflow-hidden rounded-[2rem]">
          <div className="relative h-[420px] md:h-[540px]">
            <Suspense fallback={<div className="absolute inset-0 animate-pulse bg-ink-2/40" />}>
              <NeuralNet burst={burst} reduced={reduced} mobile={mobile} />
            </Suspense>
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#100c1c_100%)]" />

            <div className="pointer-events-none absolute left-5 top-5 md:left-8 md:top-8">
              <p className="eyebrow">Live · neural network</p>
              <p className="mt-2 max-w-xs font-display text-xl leading-snug md:text-2xl">
                Signals propagate layer by layer — each neuron lights up as it activates.
              </p>
            </div>
            <div className="absolute bottom-5 right-5 md:bottom-8 md:right-8">
              <button
                type="button"
                onClick={() => setBurst((b) => b + 1)}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blush to-lavender px-5 py-3 text-sm font-semibold text-ink shadow-[0_10px_40px_-10px_#f5b8d0] transition-transform hover:scale-[1.03] active:scale-95"
              >
                <Zap className="h-4 w-4 transition-transform group-hover:rotate-12" aria-hidden />
                Fire a forward pass
              </button>
            </div>
            <p className="pointer-events-none absolute bottom-6 left-5 hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted md:left-8 md:block">
              Drag to rotate
            </p>
          </div>
          <ol className="grid grid-cols-5 border-t border-pearl/8 font-mono text-[10px] uppercase tracking-[0.15em] text-muted md:text-xs" aria-label="Network layers">
            {LAYER_LABELS.map((l, i) => (
              <li key={i} className="border-r border-pearl/5 px-2 py-3 text-center last:border-r-0">
                <span className="text-blush">{['4', '8', '8', '6', '3'][i]}</span> · {l}
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <FormulaRibbon />

      {/* pipeline */}
      <Reveal>
        <div className="rounded-[2rem] border border-pearl/8 bg-ink-2/50 p-6 md:p-10">
          <Pipeline reduced={reduced} />
        </div>
      </Reveal>

      {/* interactive algorithms */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-[2rem] border border-pearl/8 bg-ink-2/50 p-6 md:p-8">
            <KMeans reduced={reduced} />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="h-full rounded-[2rem] border border-pearl/8 bg-ink-2/50 p-6 md:p-8">
            <GradientDescent reduced={reduced} />
          </div>
        </Reveal>
      </div>
      <p className="mt-5 text-center font-mono text-[11px] text-faint">
        Interactive demos run live in your browser on synthetic data — illustrations of the algorithms, not project results.
      </p>
    </Section>
  )
}
