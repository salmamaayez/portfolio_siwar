import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Briefcase, Rocket } from 'lucide-react'
import { useRef } from 'react'
import { ease, Section, SectionHeading } from '../components/ui'
import { experiences, projects, type Project } from '../data/content'

export function Experience({ onOpen }: { onOpen: (p: Project) => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] })
  const h = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <Section id="experience" label="Experience" className="overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute left-0 top-1/3 h-[36rem] w-[36rem] rounded-full bg-rose/10 blur-[150px]" />
      <SectionHeading index="06" eyebrow="Experience" title="Where learning meets" accent="the field." />

      <ol ref={ref} className="relative mt-16 md:mt-20">
        {/* spine */}
        <div aria-hidden className="absolute bottom-0 left-[19px] top-0 w-px bg-pearl/10 md:left-1/2" />
        <motion.div aria-hidden className="absolute left-[19px] top-0 w-px bg-gradient-to-b from-blush via-lavender to-purple md:left-1/2" style={{ height: h }} />

        {experiences.map((x, i) => {
          const right = i % 2 === 1
          const proj = x.projectId ? projects.find((p) => p.id === x.projectId) : undefined
          const Icon = x.id === 'tt' ? Briefcase : Rocket
          return (
            <li key={x.id} className="relative pb-16 last:pb-0 md:grid md:grid-cols-2 md:gap-16">
              {/* milestone */}
              <motion.span
                aria-hidden
                className="absolute left-0 top-1 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-blush/50 bg-ink text-blush shadow-[0_0_30px_-5px_#f5b8d0] md:left-1/2 md:-translate-x-1/2"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                <Icon className="h-4 w-4" />
              </motion.span>

              <motion.div
                className={`pl-16 md:pl-0 ${right ? 'md:col-start-2' : 'md:col-start-1 md:text-right'}`}
                initial={{ opacity: 0, x: right ? 40 : -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease }}
              >
                <div className={`flex flex-wrap items-center gap-2 ${right ? '' : 'md:justify-end'}`}>
                  <span className="rounded-full bg-blush/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-blush">{x.kind}</span>
                  {x.period && <span className="font-mono text-xs text-muted">{x.period}</span>}
                </div>
                <p className="mt-4 font-display text-3xl leading-tight md:text-4xl">
                  {x.organization}
                  {x.unit && <span className="text-lavender"> · {x.unit}</span>}
                </p>
                <p className="mt-2 text-base font-medium text-pearl/90">{x.title}</p>
              </motion.div>

              <motion.div
                className={`mt-5 pl-16 md:mt-0 md:pl-0 ${right ? 'md:col-start-1 md:row-start-1' : 'md:col-start-2'}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, delay: 0.1, ease }}
              >
                <div className="glass rounded-3xl p-6 md:p-7">
                  <p className="leading-relaxed text-pearl/80">{x.description}</p>
                  {x.responsibilities && (
                    <ul className="mt-4 space-y-2 text-sm text-muted">
                      {x.responsibilities.map((r) => (
                        <li key={r} className="flex gap-2">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blush" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  )}
                  {x.technologies && (
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {x.technologies.map((t) => (
                        <li key={t} className="rounded-full border border-pearl/10 px-2.5 py-1 text-[11px] text-pearl/80">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  {proj && (
                    <button
                      type="button"
                      onClick={() => onOpen(proj)}
                      className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-blush"
                    >
                      View the project
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    </button>
                  )}
                </div>
              </motion.div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
