import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Architecture } from '../components/Architecture'
import { ProjectVisual } from '../components/ProjectVisual'
import { ease, PrimaryButton, Reveal, Section, SectionHeading } from '../components/ui'
import { projects, type Project } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/useMedia'

const AGVScene = lazy(() => import('../three/AGVScene'))

function FeaturedAGV({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div id="agv" className="scroll-mt-24">
      <Reveal>
        <div className="glow-border relative overflow-hidden rounded-[2.5rem] border border-blush/15 bg-gradient-to-br from-ink-3 via-ink-2 to-ink">
          <div aria-hidden className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-violet/25 blur-[120px]" />
          <div className="relative grid lg:grid-cols-2">
            {/* 3D stage */}
            <div className="relative order-1 h-[340px] sm:h-[420px] lg:order-2 lg:h-auto lg:min-h-[640px]">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,#7553b844,transparent_70%)]" />
              <Suspense fallback={null}>
                <AGVScene reduced={reduced} />
              </Suspense>
              <p className="absolute bottom-4 right-5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">Illustrative 3D render</p>
              <div className="absolute left-5 top-5 flex flex-wrap gap-2 lg:left-auto lg:right-6 lg:top-6">
                <span className="chip bg-ink/60 text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-blush" aria-hidden /> Featured project
                </span>
              </div>
            </div>

            {/* story */}
            <div className="relative order-2 p-7 sm:p-10 lg:order-1 lg:p-14">
              <div className="flex flex-wrap gap-2">
                <span className="chip text-xs">{project.context}</span>
                {project.status && (
                  <span className="chip border-blush/40 text-xs text-blush">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blush" />
                    {project.status}
                  </span>
                )}
              </div>
              <h3 className="mt-6 font-display text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[0.98] tracking-tight">
                Autonomous Guided <span className="text-gradient">Vehicle</span>
              </h3>
              <p className="mt-4 font-display text-xl text-lavender">{project.subtitle}</p>
              <p className="mt-5 max-w-xl leading-relaxed text-muted">{project.summary}</p>

              {project.contribution && (
                <div className="mt-7 rounded-2xl border border-blush/20 bg-blush/[0.06] p-5">
                  <p className="eyebrow text-blush">My role</p>
                  <p className="mt-2 text-sm leading-relaxed text-pearl/90">{project.contribution[0]}</p>
                </div>
              )}

              <div className="mt-8">
                <p className="eyebrow mb-4">Architecture</p>
                <Architecture layers={project.stack} compact />
              </div>

              <div className="mt-9">
                <PrimaryButton onClick={onOpen} icon={<ArrowUpRight className="h-4 w-4" />}>
                  Explore the project
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  )
}

function ProjectCard({ p, onOpen, i }: { p: Project; onOpen: () => void; i: number }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, delay: i * 0.05, ease }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="group flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border border-pearl/8 bg-ink-2/60 text-left transition-all duration-500 hover:-translate-y-1.5 hover:border-blush/30 hover:shadow-[0_30px_60px_-30px_#d98eaf66]"
        data-cursor="view"
        aria-label={`View details: ${p.title}`}
      >
        <div className="relative aspect-[5/3] overflow-hidden">
          <div className="h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]">
            <ProjectVisual kind={p.visual} />
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-lavender backdrop-blur">
            {p.category}
          </span>
          {p.featured && (
            <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-blush to-lavender px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink">
              Featured
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="font-mono text-[11px] text-muted">{p.context}</p>
          <h3 className="mt-2 font-display text-2xl leading-tight">{p.title}</h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{p.subtitle}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {p.tags.slice(0, 4).map((t) => (
              <li key={t} className="rounded-full border border-pearl/10 px-2.5 py-1 text-[11px] text-pearl/80">
                {t}
              </li>
            ))}
          </ul>
          <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-medium text-blush">
            View details
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </button>
    </motion.li>
  )
}

export function Projects({ onOpen }: { onOpen: (p: Project) => void }) {
  const [filter, setFilter] = useState('All')
  const featured = projects.find((p) => p.featured)
  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.map((p) => p.category)))], [])
  const list = projects.filter((p) => filter === 'All' || p.category === filter)

  return (
    <Section id="projects" label="Featured projects">
      <SectionHeading
        index="05"
        eyebrow="Featured projects"
        title="Ideas, engineered into"
        accent="reality."
        intro="From a robotic vehicle to IoT, mobile and data dashboards — real projects, presented with what is confirmed about them."
      />

      <div className="mt-14">{featured && <FeaturedAGV project={featured} onOpen={() => onOpen(featured)} />}</div>

      <div className="mt-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <h3 className="font-display text-3xl md:text-4xl">
            Project <span className="text-gradient">gallery</span>
          </h3>
          <div role="tablist" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={filter === c}
                onClick={() => setFilter(c)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors ${filter === c ? 'text-ink' : 'border border-pearl/10 text-muted hover:text-pearl'}`}
              >
                {filter === c && (
                  <motion.span layoutId="proj-filter" className="absolute inset-0 rounded-full bg-gradient-to-r from-blush to-lavender" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <motion.ul layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i} onOpen={() => onOpen(p)} />
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

    </Section>
  )
}
