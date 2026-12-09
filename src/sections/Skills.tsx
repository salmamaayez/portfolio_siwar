import { motion } from 'framer-motion'
import { Boxes, BrainCircuit, Cpu, Network, Smartphone, Workflow } from 'lucide-react'
import type { PointerEvent } from 'react'
import { skillDomains, type SkillDomain } from '../data/content'
import { ease, Section, SectionHeading } from '../components/ui'

const ICONS: Record<string, typeof Cpu> = {
  ds: BrainCircuit,
  iot: Cpu,
  dev: Smartphone,
  arch: Boxes,
  ops: Network,
  pm: Workflow,
}

const spotlight = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** Decorative scatter "constellation" for the Data Science card. */
function Constellation() {
  const pts = [
    [40, 150], [70, 120], [95, 135], [120, 95], [150, 105], [175, 70], [205, 80], [230, 50], [260, 58], [290, 30],
    [60, 60], [110, 40], [200, 140], [250, 120], [280, 150],
  ]
  return (
    <svg aria-hidden viewBox="0 0 320 180" className="absolute -right-4 bottom-0 w-[70%] max-w-md opacity-60 md:w-[55%]">
      <motion.path
        d="M30,160 C90,140 120,110 170,85 S260,40 300,25"
        fill="none"
        stroke="url(#dsline)"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.2, ease }}
      />
      <defs>
        <linearGradient id="dsline" x1="0" x2="1">
          <stop offset="0" stopColor="#F5B8D0" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      {pts.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 4 : 2.6}
          fill={i % 2 ? '#C7B6F2' : '#F5B8D0'}
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 + i * 0.06, duration: 0.5, ease }}
        />
      ))}
    </svg>
  )
}

function DomainCard({ d, i }: { d: SkillDomain; i: number }) {
  const Icon = ICONS[d.id] ?? Cpu
  const big = d.primary
  return (
    <motion.article
      onPointerMove={spotlight}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease }}
      className={`group relative overflow-hidden rounded-[2rem] border p-7 transition-colors duration-500 md:p-8 ${
        big
          ? 'glow-border border-blush/20 bg-gradient-to-br from-violet/25 via-ink-2 to-ink-2 md:col-span-2 lg:row-span-2 lg:p-10'
          : 'border-pearl/8 bg-ink-2/60 hover:border-lavender/25'
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx) var(--my), #f5b8d01a, transparent 60%)' }}
      />
      {big && <Constellation />}
      <div className="relative">
        <div className="flex items-center justify-between">
          <span
            className={`flex items-center justify-center rounded-2xl ${big ? 'h-14 w-14 bg-gradient-to-br from-blush to-purple text-ink' : 'h-11 w-11 bg-pearl/5 text-blush'}`}
          >
            <Icon className={big ? 'h-6 w-6' : 'h-5 w-5'} aria-hidden />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{d.kicker}</span>
        </div>
        <h3 className={`mt-6 font-display leading-tight ${big ? 'text-4xl md:text-5xl' : 'text-2xl'}`}>
          {big ? (
            <>
              Data Science <span className="text-gradient">&amp; Machine Learning</span>
            </>
          ) : (
            d.title
          )}
        </h3>
        <p className={`mt-3 leading-relaxed text-muted ${big ? 'max-w-lg text-base md:text-lg' : 'text-sm'}`}>{d.description}</p>

        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">Tools</p>
        <ul className={`mt-2.5 flex flex-wrap gap-2 ${big ? 'max-w-lg' : ''}`}>
          {d.tools.map((t) => (
            <li
              key={t}
              className={`rounded-full border px-3 py-1.5 transition-colors ${
                big ? 'border-blush/30 bg-blush/10 text-sm font-medium text-pearl' : 'border-pearl/10 bg-pearl/[0.03] text-xs text-pearl/85'
              }`}
            >
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">Focus</p>
        <p className={`mt-2 text-pearl/75 ${big ? 'max-w-md text-sm' : 'text-xs'}`}>{d.topics.join(' · ')}</p>
      </div>
    </motion.article>
  )
}

export function Skills() {
  return (
    <Section id="skills" label="Skills">
      <SectionHeading
        index="04"
        eyebrow="Skills & tools"
        title="A toolkit built around"
        accent="data."
        intro="Data Science leads; engineering, IoT and software foundations make it real. Tools listed here are the ones I have worked with — no self-rated scores, just the honest map."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {skillDomains.map((d, i) => (
          <DomainCard key={d.id} d={d} i={i} />
        ))}
      </div>
    </Section>
  )
}
