import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Award, ExternalLink } from 'lucide-react'
import { Section, SectionHeading, ease } from '../components/ui'
import { certifications, profile, type Certification } from '../data/content'
import { useFinePointer } from '../hooks/useMedia'

function CertCard({ c, i }: { c: Certification; i: number }) {
  const fine = useFinePointer()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 150, damping: 18 })
  const sheen = useTransform([mx, my], ([x, y]: number[]) => `radial-gradient(500px circle at ${x * 100}% ${y * 100}%, #ffffff2a, transparent 45%)`)
  const holo = useTransform(mx, [0, 1], ['0% 50%', '100% 50%'])

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: 20 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.1, delay: i * 0.1, ease }}
      style={{ perspective: 1200 }}
      className="mx-auto w-full max-w-xl"
    >
      <motion.article
        onPointerMove={(e) => {
          if (!fine) return
          const r = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width)
          my.set((e.clientY - r.top) / r.height)
        }}
        onPointerLeave={() => {
          mx.set(0.5)
          my.set(0.5)
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative aspect-[1.6/1] overflow-hidden rounded-[2rem] border border-pearl/15 bg-gradient-to-br from-ink-3 via-violet/40 to-rose/30 p-7 shadow-[0_40px_80px_-30px_#000] sm:p-9"
      >
        {/* holographic foil */}
        <motion.div
          aria-hidden
          className="absolute inset-0 opacity-20 mix-blend-color-dodge"
          style={{
            backgroundImage: 'linear-gradient(115deg, transparent 20%, #f5b8d0 35%, #c7b6f2 45%, #a78bfa 55%, transparent 70%)',
            backgroundSize: '250% 100%',
            backgroundPosition: holo,
          }}
        />
        <motion.div aria-hidden className="absolute inset-0" style={{ background: sheen }} />
        <div aria-hidden className="grid-bg absolute inset-0 opacity-50" />
        {/* circuit lines */}
        <svg aria-hidden viewBox="0 0 400 250" className="absolute inset-0 h-full w-full opacity-30">
          <path d="M0,200 H120 L150,170 H260 L290,140 H400" fill="none" stroke="#F5B8D0" strokeWidth="1" />
          <path d="M0,220 H90 L110,240 H400" fill="none" stroke="#C7B6F2" strokeWidth="1" />
          <circle cx="150" cy="170" r="3" fill="#F5B8D0" />
          <circle cx="290" cy="140" r="3" fill="#C7B6F2" />
        </svg>

        <div className="relative flex h-full flex-col justify-between" style={{ transform: 'translateZ(40px)' }}>
          <div className="flex items-start justify-between">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pearl/10 text-blush backdrop-blur">
              <Award className="h-7 w-7" aria-hidden />
            </span>
            <span className="font-display text-5xl font-semibold text-pearl/90 sm:text-6xl">{c.year}</span>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-lavender">{c.domain}</p>
            <h3 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{c.title}</h3>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-pearl/15 pt-4">
              <p className="text-sm text-pearl/80">
                {profile.firstName} {profile.lastName}
              </p>
              {c.issuer && <p className="text-sm text-pearl/70">Issued by {c.issuer}</p>}
              {c.credentialId && <p className="font-mono text-xs text-pearl/60">ID {c.credentialId}</p>}
              {c.credentialUrl && (
                <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-blush">
                  Verify <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  )
}

export function Certifications() {
  return (
    <Section id="certifications" label="Certifications">
      <SectionHeading index="07" eyebrow="Certifications" title="Proof of" accent="curiosity." align="center" />
      <div className="mt-16 grid gap-10">
        {certifications.map((c, i) => (
          <CertCard key={c.id} c={c} i={i} />
        ))}
      </div>
    </Section>
  )
}
