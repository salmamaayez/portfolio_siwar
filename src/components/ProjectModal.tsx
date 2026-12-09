import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Sparkles, X } from 'lucide-react'
import { GithubIcon } from './BrandIcons'
import { lazy, Suspense, useEffect, useRef } from 'react'
import type { Project } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/useMedia'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { Architecture } from './Architecture'
import { ProjectVisual } from './ProjectVisual'
import { ease } from './ui'

const AGVScene = lazy(() => import('../three/AGVScene'))

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-pearl/8 py-8 first:border-t-0">
      <h3 className="eyebrow mb-5">{title}</h3>
      {children}
    </section>
  )
}

export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { lock } = useSmoothScroll()
  const reduced = usePrefersReducedMotion()
  const closeBtn = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!project) return
    lastFocus.current = document.activeElement as HTMLElement
    lock(true)
    const t = setTimeout(() => closeBtn.current?.focus(), 50)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => {
      clearTimeout(t)
      lock(false)
      window.removeEventListener('keydown', esc)
      lastFocus.current?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <button type="button" aria-label="Close project" className="absolute inset-0 bg-ink/80 backdrop-blur-md" onClick={onClose} tabIndex={-1} />
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby={`pm-${project.id}`}
            className="absolute inset-x-0 bottom-0 top-[4vh] overflow-y-auto overscroll-contain rounded-t-[2rem] border-t border-pearl/10 bg-ink-2 md:inset-x-[4vw] md:top-[5vh] md:rounded-t-[2.5rem] md:border-x"
            data-lenis-prevent
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.8, ease }}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="fixed right-5 top-[calc(4vh+1rem)] z-20 flex h-11 w-11 items-center justify-center rounded-full glass transition hover:rotate-90 md:right-[calc(4vw+1.25rem)] md:top-[calc(5vh+1.25rem)]"
              aria-label="Close project details"
            >
              <X className="h-5 w-5" />
            </button>

            {/* hero */}
            <div className="relative h-[42vh] min-h-[280px] overflow-hidden md:h-[52vh]">
              {project.visual === 'agv' ? (
                <>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,#7553b855,transparent_70%)]" />
                  <Suspense fallback={null}>
                    <AGVScene reduced={reduced} />
                  </Suspense>
                  <p className="absolute right-5 top-5 hidden rounded-full bg-ink/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted md:right-24 md:block">
                    Illustrative 3D render
                  </p>
                </>
              ) : (
                <ProjectVisual kind={project.visual} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/30 to-transparent" />
            </div>

            <div className="relative mx-auto -mt-24 max-w-5xl px-5 pb-20 sm:px-8 md:-mt-32">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease }}>
                <div className="flex flex-wrap gap-2">
                  <span className="chip text-xs">{project.category}</span>
                  <span className="chip text-xs">{project.context}</span>
                  {project.status && (
                    <span className="chip border-blush/40 text-xs text-blush">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blush" />
                      {project.status}
                    </span>
                  )}
                  {project.period && <span className="chip text-xs">{project.period}</span>}
                </div>
                <h2 id={`pm-${project.id}`} className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tight">
                  {project.title}
                </h2>
                <p className="mt-3 font-display text-xl text-lavender md:text-2xl">{project.subtitle}</p>
              </motion.div>

              <div className="mt-6">
                <Block title="Overview">
                  <div className="space-y-4 text-base leading-relaxed text-pearl/80 md:text-lg">
                    {project.overview.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </Block>

                {project.contribution && (
                  <Block title="My contribution">
                    <ul className="space-y-3">
                      {project.contribution.map((c, i) => (
                        <li key={i} className="flex gap-3 rounded-2xl border border-blush/20 bg-blush/[0.06] p-5 text-pearl/90">
                          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-blush" aria-hidden />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </Block>
                )}

                {project.stack.length > 0 && (
                  <Block title="Architecture & technology stack">
                    <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
                      <Architecture layers={project.stack} />
                      <div className="text-sm leading-relaxed text-muted">
                        <p>
                          The solution is organised in four layers, from the operator interface down to the physical vehicle. Each layer uses one confirmed
                          technology of the project.
                        </p>
                        <p className="mt-4">The detailed data flows between layers will be documented alongside the upcoming live demo.</p>
                      </div>
                    </div>
                  </Block>
                )}

                <Block title="Technologies & keywords">
                  <ul className="flex flex-wrap gap-2">
                    {project.tags.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                </Block>

                {project.features && project.features.length > 0 && (
                  <Block title="Main functionalities">
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {project.features.map((f) => (
                        <li key={f} className="rounded-2xl border border-pearl/8 bg-ink/40 p-4 text-sm text-pearl/85">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </Block>
                )}

                {project.challenges && project.challenges.length > 0 && (
                  <Block title="Challenges & solutions">
                    <div className="space-y-3">
                      {project.challenges.map((c) => (
                        <div key={c.challenge} className="grid gap-3 rounded-2xl border border-pearl/8 bg-ink/40 p-5 md:grid-cols-2">
                          <p className="text-sm text-pearl/85">
                            <span className="eyebrow mb-1 block">Challenge</span>
                            {c.challenge}
                          </p>
                          <p className="text-sm text-pearl/85">
                            <span className="eyebrow mb-1 block">Solution</span>
                            {c.solution}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Block>
                )}

                {project.screenshots.length > 0 && (
                  <Block title="Screens">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {project.screenshots.map((s) => (
                        <figure key={s.src} className="overflow-hidden rounded-2xl border border-pearl/8">
                          <img src={s.src} alt={s.caption} loading="lazy" className="w-full" />
                          <figcaption className="p-3 text-xs text-muted">{s.caption}</figcaption>
                        </figure>
                      ))}
                    </div>
                  </Block>
                )}

                {(project.demoUrl || project.repoUrl) && (
                  <Block title="Links">
                    <div className="flex flex-wrap gap-3">
                      {project.demoUrl && (
                        <a href={project.demoUrl} target="_blank" rel="noreferrer" className="chip hover:border-blush/40">
                          <ExternalLink className="h-4 w-4" /> Live demo
                        </a>
                      )}
                      {project.repoUrl && (
                        <a href={project.repoUrl} target="_blank" rel="noreferrer" className="chip hover:border-blush/40">
                          <GithubIcon className="h-4 w-4" /> Source code
                        </a>
                      )}
                    </div>
                  </Block>
                )}

                {project.visual === 'agv' && !project.demoUrl && (
                  <p className="mt-4 rounded-2xl border border-dashed border-lavender/25 p-5 text-sm text-muted">
                    <span className="text-lavender">Coming soon —</span> a recorded demo of the application and the mini-AGV prototype. The 3D vehicle above is an
                    illustration, not the actual prototype.
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
