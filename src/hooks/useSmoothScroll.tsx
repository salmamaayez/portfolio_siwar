import Lenis from 'lenis'
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from './useMedia'

type ScrollTo = (target: string | number, opts?: { offset?: number; immediate?: boolean }) => void
type Ctx = { scrollTo: ScrollTo; lock: (locked: boolean) => void }

const ScrollCtx = createContext<Ctx>({ scrollTo: () => {}, lock: () => {} })

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true })
    lenisRef.current = lenis
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduced])

  const scrollTo: ScrollTo = (target, opts) => {
    const lenis = lenisRef.current
    if (lenis) {
      lenis.scrollTo(target as string, { offset: opts?.offset ?? 0, immediate: opts?.immediate })
      return
    }
    if (typeof target === 'number') window.scrollTo({ top: target })
    else document.querySelector(target)?.scrollIntoView({ block: 'start' })
  }

  const lock = (locked: boolean) => {
    const lenis = lenisRef.current
    if (lenis) {
      if (locked) lenis.stop()
      else lenis.start()
    }
    document.documentElement.style.overflow = locked ? 'hidden' : ''
  }

  return <ScrollCtx.Provider value={{ scrollTo, lock }}>{children}</ScrollCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSmoothScroll = () => useContext(ScrollCtx)
