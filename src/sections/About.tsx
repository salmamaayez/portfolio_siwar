import { motion, useScroll, useTransform } from 'framer-motion'
import { BookOpen, GraduationCap, Languages, MapPin, Users } from 'lucide-react'
import { useRef } from 'react'
import { contact, education, profile } from '../data/content'
import { usePrefersReducedMotion } from '../hooks/useMedia'
import { ease, Reveal, Section, SectionHeading } from '../components/ui'

function EducationTimeline() {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <div className="mt-24">
      <Reveal className="mb-10 flex items-center gap-3">
        <GraduationCap className="h-5 w-5 text-blush" aria-hidden />
        <h3 className="eyebrow">Academic path</h3>
      </Reveal>
      <ol ref={ref} className="relative grid gap-10 md:grid-cols-3 md:gap-6">
        {/* track */}
        <div aria-hidden className="absolute left-[11px] top-0 h-full w-px bg-pearl/10 md:left-0 md:top-[11px] md:h-px md:w-full" />
        <motion.div
          aria-hidden
          className="absolute left-[11px] top-0 h-full w-px origin-top bg-gradient-to-b from-blush via-lavender to-purple md:hidden"
          style={{ scaleY: scale }}
        />
        <motion.div
          aria-hidden
          className="absolute left-0 top-[11px] hidden h-px w-full origin-left bg-gradient-to-r from-blush via-lavender to-purple md:block"
          style={{ scaleX: scale }}
        />
        {education.map((e, i) => {
          const current = i === education.length - 1
          return (
            <motion.li
              key={e.id}
              className="relative pl-10 md:pl-0 md:pt-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: i * 0.15, ease }}
            >
              <span
                aria-hidden
                className={`absolute left-0 top-0 flex h-[23px] w-[23px] items-center justify-center rounded-full border ${current ? 'border-blush bg-blush/20' : 'border-lavender/50 bg-ink'}`}
              >
                <span className={`h-2 w-2 rounded-full ${current ? 'bg-blush shadow-[0_0_14px_#f5b8d0]' : 'bg-lavender'}`} />
                {current && <span className="absolute inset-0 animate-ping rounded-full border border-blush/50" />}
              </span>
              <div className={`rounded-3xl p-6 ${current ? 'glass glow-border' : 'border border-pearl/5 bg-ink-2/50'}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-blush">{String(i + 1).padStart(2, '0')}</span>
                  {e.status && (
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${current ? 'bg-blush/15 text-blush' : 'bg-pearl/5 text-muted'}`}>
                      {e.status}
                    </span>
                  )}
                  {e.period && <span className="font-mono text-xs text-muted">{e.period}</span>}
                </div>
                <p className="mt-3 font-display text-xl leading-snug md:text-2xl">{e.title}</p>
                <p className="mt-1.5 text-sm text-muted">{e.detail}</p>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

export function About() {
  const reduced = usePrefersReducedMotion()
  const imgWrap = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: imgWrap, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%'])

  const facts = [
    { icon: GraduationCap, k: 'Studying', v: `Data Science Engineering · ${profile.institutionShort}` },
    { icon: BookOpen, k: 'Background', v: 'Licence in Computer Science' },
    contact.location ? { icon: MapPin, k: 'Based in', v: contact.location } : null,
    { icon: Languages, k: 'Languages', v: profile.languages.join(' · ') },
  ].filter(Boolean) as { icon: typeof MapPin; k: string; v: string }[]

  return (
    <Section id="about" label="About me">
      <div aria-hidden className="pointer-events-none absolute right-0 top-40 h-[40rem] w-[40rem] rounded-full bg-violet/10 blur-[140px]" />
      <SectionHeading index="02" eyebrow="About me" title="Curious about data," accent="driven by impact." />

      <div className="mt-16 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-16">
        {/* portrait */}
        <Reveal className="lg:col-span-5">
          <div ref={imgWrap} className="relative mx-auto max-w-md">
            <div aria-hidden className="absolute -inset-3 rounded-[2.4rem] bg-gradient-to-br from-blush/40 via-violet/20 to-transparent blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-pearl/10" data-cursor="view">
              <motion.picture style={{ y: imgY }} className="block scale-[1.18]">
                <source srcSet={profile.photo.portrait} type="image/webp" />
                <img
                  src={profile.photo.portraitFallback}
                  alt={profile.photo.alt}
                  width={680}
                  height={850}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover"
                />
              </motion.picture>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-violet/10 mix-blend-normal" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                <div>
                  <p className="font-display text-3xl">{profile.firstName}</p>
                  <p className="eyebrow mt-1">{profile.track} · {profile.institutionShort}</p>
                </div>
                {contact.location && <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-pearl/60">{contact.location}</span>}
              </div>
            </div>
            {/* rotating stamp */}
            <div aria-hidden className="absolute -right-6 -top-6 hidden h-28 w-28 sm:block">
              <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
                <defs>
                  <path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <circle cx="50" cy="50" r="49" fill="#191327" stroke="#F5B8D044" />
                <text fontSize="8.4" letterSpacing="2.6" fill="#F5B8D0" fontFamily="Plus Jakarta Sans, sans-serif">
                  <textPath href="#circ">DATA · INTELLIGENCE · IMPACT · </textPath>
                </text>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-display text-2xl text-lavender">∑</span>
            </div>
          </div>
        </Reveal>

        {/* story */}
        <div className="lg:col-span-7">
          <div className="space-y-6 text-[1.05rem] leading-[1.85] text-pearl/80 md:text-lg">
            {profile.bio.map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p>{p}</p>
              </Reveal>
            ))}
          </div>

          <dl className="mt-12 grid gap-4 sm:grid-cols-2">
            {facts.map(({ icon: Icon, k, v }, i) => (
              <Reveal key={k} delay={i * 0.06}>
                <div className="group flex h-full items-start gap-4 rounded-2xl border border-pearl/8 bg-ink-2/60 p-5 transition-colors duration-500 hover:border-blush/30">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blush/20 to-violet/20 text-blush transition-transform duration-500 group-hover:scale-110">
                    <Icon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{k}</dt>
                    <dd className="mt-1 text-sm font-medium text-pearl">{v}</dd>
                  </div>
                </div>
              </Reveal>
            ))}
          </dl>

          <Reveal className="mt-10">
            <p className="eyebrow mb-4">Passionate about</p>
            <ul className="flex flex-wrap gap-2.5">
              {profile.interests.map((it, i) => (
                <motion.li
                  key={it}
                  className="chip"
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.5, ease }}
                  whileHover={{ y: -3, borderColor: '#F5B8D066' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blush to-purple" aria-hidden />
                  {it}
                </motion.li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      <EducationTimeline />

      {/* beyond the screen */}
      <Reveal className="mt-16">
        <div className="grid gap-4 rounded-3xl border border-pearl/8 bg-ink-2/40 p-6 sm:grid-cols-2 md:p-8">
          <div className="flex items-start gap-4">
            <Users className="mt-1 h-5 w-5 shrink-0 text-lavender" aria-hidden />
            <div>
              <p className="eyebrow">Student life</p>
              <p className="mt-2 text-pearl/85">{profile.clubs.join(' · ')}</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="mt-0.5 font-display text-xl text-blush" aria-hidden>
              ♡
            </span>
            <div>
              <p className="eyebrow">Beyond the screen</p>
              <p className="mt-2 text-pearl/85">{profile.hobbies.join(' · ')}</p>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
