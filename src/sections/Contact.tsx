import { motion } from 'framer-motion'
import { ArrowUp, Check, Copy, Download, Mail, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons'
import { ease, Magnetic, PrimaryButton, Reveal } from '../components/ui'
import { contact, profile } from '../data/content'
import { useSmoothScroll } from '../hooks/useSmoothScroll'

export function Contact() {
  const { scrollTo } = useSmoothScroll()
  const [copied, setCopied] = useState(false)

  const socials = [
    contact.linkedin && { label: 'LinkedIn', href: contact.linkedin, icon: LinkedinIcon },
    contact.github && { label: 'GitHub', href: contact.github, icon: GithubIcon },
  ].filter(Boolean) as { label: string; href: string; icon: typeof GithubIcon }[]

  const copy = async () => {
    if (!contact.email) return
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable — mailto link still works */
    }
  }

  const words = ["LET'S", 'CREATE', 'SOMETHING', 'INTELLIGENT.']

  return (
    <section id="contact" aria-label="Contact" className="relative overflow-hidden px-5 pb-10 pt-28 sm:px-8 md:pt-40 lg:px-16">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="animate-aurora absolute left-1/2 top-1/3 h-[50rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#7553b855,transparent_60%)] blur-2xl" />
        <div className="animate-aurora absolute bottom-0 right-0 h-[30rem] w-[30rem] rounded-full bg-rose/20 blur-[140px]" style={{ animationDelay: '-6s' }} />
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_40%,#000_10%,transparent_65%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <Reveal className="flex items-center justify-center gap-3">
          <span className="font-mono text-xs text-blush">08</span>
          <span className="h-px w-10 bg-gradient-to-r from-blush to-transparent" />
          <span className="eyebrow">Contact</span>
        </Reveal>

        <h2 className="mt-8 text-center font-display text-[clamp(2.6rem,9.5vw,8.5rem)] font-semibold leading-[0.92] tracking-[-0.03em]" aria-label="Let's create something intelligent.">
          {words.map((w, i) => (
            <span key={w} aria-hidden className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`inline-block ${i === 3 ? 'text-gradient-anim' : ''}`}
                initial={{ y: '105%' }}
                whileInView={{ y: '0%' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 1.1, delay: i * 0.1, ease }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h2>

        <Reveal delay={0.3} className="mx-auto mt-10 max-w-xl text-center">
          <p className="text-base leading-relaxed text-muted md:text-lg">
            Have a question, an idea or a project in mind? Let’s talk about data, AI and intelligent systems.
          </p>
        </Reveal>

        <Reveal delay={0.4} className="mt-12 flex flex-col items-center gap-6">
          {contact.email && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <PrimaryButton href={`mailto:${contact.email}`} icon={<Mail className="h-4 w-4" />}>
                {contact.email}
              </PrimaryButton>
              <Magnetic>
                <button
                  type="button"
                  onClick={copy}
                  className="flex h-[52px] w-[52px] items-center justify-center rounded-full glass transition hover:border-blush/40"
                  aria-label={copied ? 'Email copied' : 'Copy email address'}
                >
                  {copied ? <Check className="h-4 w-4 text-blush" /> : <Copy className="h-4 w-4" />}
                </button>
              </Magnetic>
            </div>
          )}

          <ul className="flex flex-wrap items-center justify-center gap-3">
            {socials.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <Magnetic>
                  <a href={href} target="_blank" rel="noreferrer" className="chip px-5 py-3 transition hover:border-blush/40 hover:text-blush">
                    <Icon className="h-4 w-4" /> {label}
                  </a>
                </Magnetic>
              </li>
            ))}
            {profile.cv && (
              <li>
                <Magnetic>
                  <a href={profile.cv} download="Siwar-Maaoui-CV.pdf" className="chip border-blush/40 px-5 py-3 text-blush transition hover:bg-blush/10">
                    <Download className="h-4 w-4" /> Download CV
                  </a>
                </Magnetic>
              </li>
            )}
            {contact.showPhone && contact.phone && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="chip px-5 py-3 transition hover:border-blush/40 hover:text-blush">
                  <Phone className="h-4 w-4" /> {contact.phone}
                </a>
              </li>
            )}
            {contact.location && (
              <li className="chip px-5 py-3 text-muted">
                <MapPin className="h-4 w-4 text-blush" /> {contact.location}
              </li>
            )}
          </ul>
        </Reveal>

        <footer className="mt-28 flex flex-col items-center justify-between gap-6 border-t border-pearl/8 pt-8 md:flex-row">
          <p className="font-display text-lg">
            {profile.firstName} <span className="text-gradient">{profile.lastName}</span>
          </p>
          <p className="text-center font-mono text-[11px] text-faint">
            © {new Date().getFullYear()} · {profile.role} — {profile.track} · {profile.institutionShort}
          </p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="group inline-flex items-center gap-2 text-sm text-muted transition hover:text-pearl"
          >
            Back to top
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-pearl/15 transition group-hover:border-blush/50 group-hover:text-blush">
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </footer>
      </div>
    </section>
  )
}
