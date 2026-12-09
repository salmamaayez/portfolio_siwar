import { motion } from 'framer-motion'
import { Cloud, Cpu, Server, Smartphone } from 'lucide-react'
import type { StackLayer } from '../data/content'
import { ease } from './ui'

const ICONS = [Smartphone, Server, Cloud, Cpu]

/** Layered architecture view built only from the confirmed stack. */
export function Architecture({ layers, compact = false }: { layers: StackLayer[]; compact?: boolean }) {
  return (
    <ol className="relative space-y-3" aria-label="Architecture layers">
      {layers.map((l, i) => {
        const Icon = ICONS[i] ?? Cpu
        return (
          <motion.li
            key={l.layer}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: i * 0.12, ease }}
            className="relative"
          >
            {i < layers.length - 1 && (
              <span aria-hidden className="absolute top-full z-0 h-3 w-px overflow-visible" style={{ left: compact ? 31 : 35 }}>
                <svg className="absolute -left-[3px] top-0 h-3 w-[7px] overflow-visible" viewBox="0 0 7 12">
                  <line x1="3.5" y1="0" x2="3.5" y2="12" stroke="#F5B8D0" strokeWidth="2" strokeDasharray="2 3" className="animate-dash" />
                </svg>
              </span>
            )}
            <div
              className={`relative z-10 flex items-center gap-4 rounded-2xl border border-pearl/8 bg-ink/60 ${compact ? 'p-3' : 'p-4'} transition-colors hover:border-blush/30`}
            >
              <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blush/25 to-violet/30 text-blush">
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{l.layer}</p>
                <p className="truncate text-sm font-semibold text-pearl md:text-base">{l.tech}</p>
              </div>
              {!compact && <p className="hidden max-w-[16rem] text-right text-xs text-muted sm:block">{l.note}</p>}
            </div>
          </motion.li>
        )
      })}
    </ol>
  )
}
