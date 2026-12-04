import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { SECTIONS } from '../data/coffeeData'
import { setScrollMetrics } from '../store/sceneStore'
import { clamp } from '../utils/format'

interface ScrollState {
  activeSectionIndex: number
  isPastHeroCue: boolean
  scrollToSection: (sectionId: string) => void
}

export function useScrollProgress(prefersReducedMotion: boolean): ScrollState {
  const [activeSectionIndex, setActiveSectionIndex] = useState(0)
  const [isPastHeroCue, setIsPastHeroCue] = useState(false)
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    let rafId = 0

    const updateFromWindow = () => {
      const scrollTop = window.scrollY
      const vh = Math.max(1, window.innerHeight)
      const docHeight = document.documentElement.scrollHeight - vh
      const ratio = docHeight > 0 ? clamp(scrollTop / docHeight, 0, 1) : 0
      const scrollScreens = scrollTop / vh

      setScrollMetrics(ratio, scrollScreens)

      const pastCue = scrollScreens > 0.12
      setIsPastHeroCue((prev) => (prev !== pastCue ? pastCue : prev))

      let idx = 0
      if (scrollScreens >= 3.45) idx = 4
      else if (scrollScreens >= 2.5) idx = 3
      else if (scrollScreens >= 1.5) idx = 2
      else if (scrollScreens >= 0.5) idx = 1
      else idx = 0

      setActiveSectionIndex((prev) => (prev !== idx ? idx : prev))
    }

    if (!prefersReducedMotion) {
      const lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.2,
      })
      lenisRef.current = lenis
      lenis.on('scroll', updateFromWindow)

      const raf = (time: number) => {
        lenis.raf(time)
        rafId = window.requestAnimationFrame(raf)
      }
      rafId = window.requestAnimationFrame(raf)
    }

    window.addEventListener('scroll', updateFromWindow, { passive: true })
    window.addEventListener('resize', updateFromWindow, { passive: true })
    updateFromWindow()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      lenisRef.current?.destroy()
      lenisRef.current = null
      window.removeEventListener('scroll', updateFromWindow)
      window.removeEventListener('resize', updateFromWindow)
    }
  }, [prefersReducedMotion])

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const targetEl = document.getElementById(sectionId)
      if (!targetEl) {
        const meta = SECTIONS.find((s) => s.id === sectionId)
        if (!meta) return
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight
        window.scrollTo({
          top: docHeight * meta.scrollAnchor,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        })
        return
      }

      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(targetEl, {
          offset: 0,
          duration: 1.15,
        })
      } else {
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        })
      }
    },
    [prefersReducedMotion],
  )

  return { activeSectionIndex, isPastHeroCue, scrollToSection }
}
