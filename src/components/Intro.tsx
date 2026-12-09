import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ease } from './ui'

/** Cinematic entrance: monogram + counter, then a curtain lifts. ~1.7s. */
export function Intro({ onDone, skip }: { onDone: () => void; skip: boolean }) {
  const [count, setCount] = useState(0)
  const [show, setShow] = useState(!skip)

  useEffect(() => {
    if (skip) {
      onDone()
      return
    }
    document.documentElement.style.overflow = 'hidden'
    const start = performance.now()
    const D = 1400
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / D)
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else
        setTimeout(() => {
          setShow(false)
          document.documentElement.style.overflow = ''
          onDone()
        }, 250)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1, ease }}
          aria-hidden
        >
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#7553b833,transparent_60%)]" />
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1, ease }}
            className="relative flex h-28 w-28 items-center justify-center"
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
              <defs>
                <linearGradient id="ig" x1="0" x2="1">
                  <stop offset="0" stopColor="#F5B8D0" />
                  <stop offset="1" stopColor="#A78BFA" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="46" fill="none" stroke="#ffffff14" strokeWidth="1" />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="url(#ig)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray={289}
                strokeDashoffset={289 - (289 * count) / 100}
              />
            </svg>
            <span className="font-display text-4xl text-gradient">SM</span>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease }}
            className="mt-8 eyebrow"
          >
            Loading the data universe
          </motion.p>
          <p className="absolute bottom-8 right-8 font-display text-6xl font-semibold tabular-nums text-pearl/90 md:text-8xl">
            {count}
            <span className="text-blush">%</span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
