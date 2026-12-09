import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { ArrowDownRight, BrainCircuit, Cpu, Download, Database } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { profile } from '../data/content'
import { useFinePointer, useIsMobile, usePrefersReducedMotion } from '../hooks/useMedia'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { ease, PrimaryButton } from '../components/ui'

const HeroScene = lazy(() => import('../three/HeroScene'))

function Letters({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className={`flex overflow-hidden pb-[0.08em] ${className ?? ''}`} aria-hidden>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: '115%', rotate: 8 }}
          animate={{ y: '0%', rotate: 0 }}
          transition={{ duration: 1.1, delay: delay + i * 0.045, ease }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  )
}

function RotatingRole() {
  const [i, setI] = useState(0)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setI((v) => (v + 1) % profile.rotatingRoles.length), 2600)
    return () => clearInterval(id)
  }, [reduced])
  return (
    <span className="relative inline-block overflow-hidden align-top font-semibold">
      {/* invisible sizer = longest label, keeps width & baseline stable */}
      <span aria-hidden className="invisible whitespace-nowrap">
        {profile.rotatingRoles.reduce((a, b) => (b.length > a.length ? b : a))}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={profile.rotatingRoles[i]}
          className="absolute left-0 top-0 whitespace-nowrap text-gradient"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          {profile.rotatingRoles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const floatChips = [
  { label: 'Data Science', icon: Database, cls: 'left-[1%] top-[22%] md:left-[-14%]', d: 0 },
  { label: 'AI · ML', icon: BrainCircuit, cls: 'right-[1%] top-[40%] md:right-[-12%]', d: 1.2 },
  { label: 'IoT · ESP32', icon: Cpu, cls: 'left-[1%] bottom-[16%] md:left-[-10%]', d: 2.1 },
]

function Portrait({ ready }: { ready: boolean }) {
  const fine = useFinePointer()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 20 })
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 20 })

  return (
    <motion.div
      className="relative mx-auto w-[min(78vw,400px)] lg:w-[min(32vw,460px)]"
      style={{ perspective: 1200 }}
      initial={{ opacity: 0, y: 60, scale: 0.94 }}
      animate={ready ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 1.4, delay: 0.35, ease }}
      onPointerMove={(e) => {
        if (!fine) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
    >
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative aspect-[592/755]">
        {/* orbit rings */}
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="animate-spin-slow pointer-events-none absolute left-1/2 top-[38%] w-[135%] -translate-x-1/2 -translate-y-1/2 opacity-70"
        >
          <defs>
            <linearGradient id="orb" x1="0" x2="1">
              <stop offset="0" stopColor="#F5B8D0" />
              <stop offset="1" stopColor="#7553B8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="none" stroke="url(#orb)" strokeWidth=".4" strokeDasharray="1 3" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="#C7B6F2" strokeOpacity=".18" strokeWidth=".3" />
          <circle cx="196" cy="100" r="1.6" fill="#F5B8D0" />
          <circle cx="18" cy="100" r="1.1" fill="#A78BFA" />
        </svg>

        {/* arch glow backdrop */}
        <div className="absolute inset-x-[4%] bottom-0 top-[6%] overflow-hidden rounded-t-[999px] rounded-b-[2.25rem]">
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_20%,#f5b8d0_0%,#d98eaf_22%,#7553b8_55%,#191327_85%)] opacity-90" />
          <div className="animate-aurora absolute -inset-1/4 bg-[conic-gradient(from_120deg_at_50%_50%,#f5b8d055,#a78bfa44,#7553b800,#f5b8d055)] blur-2xl" />
          <div className="grid-bg absolute inset-0 opacity-40" />
        </div>
        {/* luminous arch outline, offset */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[-3%] top-[2%] rounded-t-[999px] rounded-b-[2.5rem] border border-blush/40 shadow-[0_0_60px_-10px_#f5b8d0aa]"
          style={{ transform: 'translateZ(-30px)' }}
        />

        {/* photo */}
        <motion.img
          src={profile.photo.cutout}
          alt={profile.photo.alt}
          width={592}
          height={755}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-x-[4%] bottom-0 h-auto w-[92%] [mask-image:linear-gradient(to_bottom,#000_72%,transparent_99%)]"
          style={{ x: px, translateZ: 40 }}
        />

        {/* floating chips */}
        {floatChips.map(({ label, icon: Icon, cls, d }) => (
          <motion.div
            key={label}
            className={`absolute ${cls}`}
            style={{ translateZ: 70 }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={ready ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 1.2 + d * 0.2, duration: 0.8, ease }}
          >
            <div className="animate-float glass flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium shadow-[0_15px_40px_-20px_#000] md:text-sm" style={{ animationDelay: `${d}s` }}>
              <Icon className="h-4 w-4 text-blush" aria-hidden />
              {label}
            </div>
          </motion.div>
        ))}

        {/* institution badge */}
        <motion.div
          className="absolute -bottom-5 right-[2%] md:right-[-6%]"
          style={{ translateZ: 90 }}
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.6, duration: 0.9, ease }}
        >
          <div className="glass glow-border rounded-2xl px-4 py-3 shadow-[0_20px_50px_-20px_#000]">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-lavender">Currently</p>
            <p className="mt-0.5 text-sm font-semibold">
              Data Science Eng. <span className="text-blush">@ {profile.institutionShort}</span>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const mobile = useIsMobile()
  const reduced = usePrefersReducedMotion()
  const { scrollTo } = useSmoothScroll()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -120])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  return (
    <section
      id="home"
      ref={ref}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-24 pt-28 sm:px-8 lg:px-16 lg:pt-24"
    >
      {/* atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="animate-aurora absolute -left-1/4 top-[-20%] h-[70vh] w-[70vw] rounded-full bg-violet/25 blur-[120px]" />
        <div className="animate-aurora absolute -right-1/4 bottom-[-10%] h-[60vh] w-[60vw] rounded-full bg-rose/15 blur-[120px]" style={{ animationDelay: '-8s' }} />
      </div>
      <motion.div aria-hidden className="absolute inset-0" style={{ opacity: fade }}>
        <Suspense fallback={null}>
          <HeroScene mobile={mobile} reduced={reduced} />
        </Suspense>
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-ink" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-12 lg:gap-8">
        <motion.div className="lg:col-span-7" style={{ y: textY }}>
          <motion.div
            className="mb-6 flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={ready ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease }}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blush opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blush" />
            </span>
            <span className="eyebrow">Portfolio · {profile.institution}</span>
          </motion.div>

          <h1 className="font-display font-semibold leading-[0.88] tracking-[-0.035em]">
            <span className="sr-only">
              {profile.firstName} {profile.lastName}
            </span>
            {ready && (
              <>
                <Letters text={profile.firstName.toUpperCase()} delay={0.1} className="block text-[clamp(2.5rem,8.5vw,6.25rem)]" />
                <Letters
                  text={profile.lastName.toUpperCase()}
                  delay={0.35}
                  className="block text-[clamp(2.5rem,8.5vw,6.25rem)] text-gradient-anim"
                />
              </>
            )}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.9, ease }}
            className="mt-8 space-y-5"
          >
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-medium text-pearl/90 md:text-lg">
              <span>{profile.role}</span>
              <span className="h-4 w-px bg-blush/60" aria-hidden />
              <span className="text-lavender">{profile.track}</span>
            </p>
            <p className="text-sm text-muted md:text-base">
              Exploring <RotatingRole />
            </p>
            <p className="max-w-xl text-xl font-normal leading-snug text-pearl/90 md:text-2xl">
              “{profile.tagline}”
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 1.15, ease }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <PrimaryButton onClick={() => scrollTo('#about')}>
              Explore My Universe
            </PrimaryButton>
            <PrimaryButton variant="ghost" onClick={() => scrollTo('#agv')} icon={<ArrowDownRight className="h-4 w-4" />}>
              The AGV Project
            </PrimaryButton>
            {profile.cv && (
              <PrimaryButton variant="ghost" href={profile.cv} download="Siwar-Maaoui-CV.pdf" icon={<Download className="h-4 w-4" />}>
                Download CV
              </PrimaryButton>
            )}
          </motion.div>
        </motion.div>

        <div className="lg:col-span-5">
          <Portrait ready={ready} />
        </div>
      </div>

      {/* scroll indicator */}
      <motion.button
        type="button"
        onClick={() => scrollTo('#about')}
        aria-label="Scroll to About"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex [@media(max-height:760px)]:!hidden"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.8, duration: 1 }}
        data-cursor="link"
      >
        <span className="flex h-11 w-7 justify-center rounded-full border border-pearl/25 pt-2">
          <span className="h-2 w-1 rounded-full bg-blush" style={{ animation: 'scroll-dot 1.8s ease-in-out infinite' }} />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Scroll</span>
      </motion.button>
    </section>
  )
}
