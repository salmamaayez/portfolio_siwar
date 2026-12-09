import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMedia'

/** Elegant dot + ring cursor. Desktop (fine pointer) only. */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = usePrefersReducedMotion()
  const enabled = fine && !reduced
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 })
  const [mode, setMode] = useState<'default' | 'link' | 'view' | 'drag'>('default')
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-custom-cursor')
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setHidden(false)
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor],a,button,input,label,select')
      const m = t?.dataset.cursor
      setMode(m === 'view' ? 'view' : m === 'drag' ? 'drag' : t ? 'link' : 'default')
    }
    const leave = () => setHidden(true)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  const size = mode === 'view' ? 88 : mode === 'drag' ? 64 : mode === 'link' ? 52 : 34

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: hidden ? 0 : 1 }}>
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border border-blush/60 mix-blend-difference"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: size,
          backgroundColor: mode === 'view' || mode === 'drag' ? 'rgba(245,184,208,0.95)' : 'rgba(245,184,208,0)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      >
        {(mode === 'view' || mode === 'drag') && (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink">{mode === 'view' ? 'View' : 'Drag'}</span>
        )}
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-blush"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ scale: mode === 'default' ? 1 : 0 }}
      />
    </div>
  )
}
