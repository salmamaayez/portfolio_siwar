import { motion, useMotionValue, useSpring, type HTMLMotionProps } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { useFinePointer } from '../hooks/useMedia'

export const ease = [0.22, 1, 0.36, 1] as const

/** Fade + rise when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'p' | 'span'
}) {
  const M = motion[as] as typeof motion.div
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </M>
  )
}

/** Word-by-word masked reveal for headings. */
export function SplitReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.9, delay: delay + i * 0.06, ease }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  accent,
  intro,
  align = 'left',
}: {
  index: string
  eyebrow: string
  title: string
  accent?: string
  intro?: string
  align?: 'left' | 'center'
}) {
  const center = align === 'center'
  return (
    <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <Reveal className={`mb-5 flex items-center gap-3 ${center ? 'justify-center' : ''}`}>
        <span className="font-mono text-xs text-blush">{index}</span>
        <span className="h-px w-10 bg-gradient-to-r from-blush to-transparent" />
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <h2 className="font-display text-[clamp(2.4rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.02em]">
        <SplitReveal text={title} />
        {accent && (
          <>
            {' '}
            <span className="text-gradient">
              <SplitReveal text={accent} delay={0.15} />
            </span>
          </>
        )}
      </h2>
      {intro && (
        <Reveal delay={0.2}>
          <p className={`mt-6 text-base leading-relaxed text-muted md:text-lg ${center ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  )
}

/** Button that is gently attracted to the pointer (desktop only). */
export function Magnetic({
  children,
  strength = 0.35,
  className,
  ...rest
}: { children: ReactNode; strength?: number } & HTMLMotionProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  href,
  icon,
  variant = 'solid',
  ariaLabel,
  download,
}: {
  children: ReactNode
  onClick?: () => void
  href?: string
  icon?: ReactNode
  variant?: 'solid' | 'ghost'
  ariaLabel?: string
  download?: string
}) {
  const cls =
    variant === 'solid'
      ? 'group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-blush via-lavender to-purple px-7 py-4 text-sm font-semibold text-ink shadow-[0_10px_40px_-10px_#f5b8d0aa] transition-shadow duration-500 hover:shadow-[0_14px_60px_-8px_#c7b6f2cc]'
      : 'group relative inline-flex items-center gap-3 overflow-hidden rounded-full glass px-7 py-4 text-sm font-medium text-pearl transition-colors duration-500 hover:border-blush/40'
  const inner = (
    <>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />
      <span className="relative">{children}</span>
      {icon && (
        <span className="relative transition-transform duration-500 group-hover:translate-x-1">{icon}</span>
      )}
    </>
  )
  return (
    <Magnetic>
      {href ? (
        <a href={href} className={cls} data-cursor="link" aria-label={ariaLabel} download={download} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
          {inner}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={cls} data-cursor="link" aria-label={ariaLabel}>
          {inner}
        </button>
      )}
    </Magnetic>
  )
}

/** Section wrapper with consistent spacing. */
export function Section({
  id,
  children,
  className = '',
  label,
}: {
  id: string
  children: ReactNode
  className?: string
  label?: string
}) {
  return (
    <section id={id} aria-label={label} className={`relative px-5 py-24 sm:px-8 md:py-36 lg:px-16 ${className}`}>
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </section>
  )
}
