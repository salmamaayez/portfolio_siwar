import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { sections, profile } from '../data/content'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { ease } from './ui'

function useActiveSection() {
  const [active, setActive] = useState<string>('home')
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

export function Nav() {
  const active = useActiveSection()
  const { scrollTo, lock } = useSmoothScroll()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    lock(open)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // wait a frame so scroll lock is released first
    requestAnimationFrame(() => scrollTo(`#${id}`))
  }

  const activeIndex = sections.findIndex((s) => s.id === active)

  return (
    <>
      {/* scroll progress */}
      <motion.div
        aria-hidden
        className="fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-blush via-lavender to-purple"
        style={{ scaleX: progress }}
      />

      <header
        className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-3 transition-colors duration-500 sm:px-8 lg:px-10 ${scrolled ? "border-b border-pearl/5 bg-ink/75 backdrop-blur-xl" : "border-b border-transparent"}`}
      >
        <button
          type="button"
          onClick={() => go('home')}
          className="group flex items-center gap-3"
          aria-label="Back to top"
          data-cursor="link"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full glass glow-border">
            <span className="font-display text-base text-gradient">SM</span>
          </span>
          <span
            className={`hidden text-sm font-medium tracking-wide text-pearl/90 transition-opacity duration-500 sm:block ${scrolled ? 'opacity-0' : 'opacity-100'}`}
          >
            {profile.firstName} {profile.lastName}
          </span>
        </button>

        {/* desktop pill */}
        <nav
          aria-label="Primary"
          className={`absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 rounded-full glass p-1.5 transition-all duration-700 xl:block ${scrolled ? 'shadow-[0_10px_40px_-15px_#000]' : ''}`}
        >
          <ul className="flex items-center">
            {sections.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={active === s.id ? 'true' : undefined}
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] transition-colors duration-300 2xl:px-4 ${active === s.id ? 'text-ink' : 'text-pearl/70 hover:text-pearl'}`}
                  data-cursor="link"
                >
                  {active === s.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-blush to-lavender"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative font-medium">{s.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {profile.cv && (
            <a
              href={profile.cv}
              download="Siwar-Maaoui-CV.pdf"
              className="flex h-11 items-center gap-2 rounded-full glass px-4 text-xs font-semibold text-pearl transition hover:border-blush/40 hover:text-blush"
              aria-label="Download CV (PDF)"
              data-cursor="link"
            >
              <Download className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">CV</span>
            </a>
          )}
          <span className="hidden font-mono text-xs text-muted md:block">
            <span className="text-blush">{String(Math.max(activeIndex, 0) + 1).padStart(2, '0')}</span> /{' '}
            {String(sections.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="relative flex h-11 w-11 items-center justify-center rounded-full glass xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className="relative block h-3 w-5">
              <motion.span
                className="absolute left-0 top-0 h-[1.5px] w-5 rounded bg-pearl"
                animate={open ? { rotate: 45, y: 5.5 } : { rotate: 0, y: 0 }}
              />
              <motion.span
                className="absolute bottom-0 left-0 h-[1.5px] w-5 rounded bg-pearl"
                animate={open ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }}
              />
            </span>
          </button>
        </div>
      </header>

      {/* mobile / tablet full-screen menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-30 flex flex-col bg-ink/95 px-6 pb-10 pt-24 backdrop-blur-xl xl:hidden"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 38px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 44px) 38px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 44px) 38px)' }}
            transition={{ duration: 0.7, ease }}
          >
            <div aria-hidden className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-violet/30 blur-3xl" />
            <ul className="relative flex flex-1 flex-col justify-center gap-1">
              {sections.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}
                >
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    className="group flex w-full items-baseline gap-4 py-2 text-left"
                  >
                    <span className="font-mono text-xs text-blush">{String(i + 1).padStart(2, '0')}</span>
                    <span
                      className={`font-display text-[clamp(2rem,9vw,3.5rem)] font-semibold leading-none ${active === s.id ? 'text-gradient' : 'text-pearl/85'}`}
                    >
                      {s.label}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
            {profile.cv && (
              <motion.a
                href={profile.cv}
                download="Siwar-Maaoui-CV.pdf"
                className="relative mb-8 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-blush to-lavender px-6 py-3.5 text-sm font-semibold text-ink"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6, ease }}
              >
                <Download className="h-4 w-4" aria-hidden />
                Download CV
              </motion.a>
            )}
            <p className="relative eyebrow">
              {profile.role} · {profile.track}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
