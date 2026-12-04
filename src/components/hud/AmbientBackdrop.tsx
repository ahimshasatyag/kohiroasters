import { useEffect, useRef } from 'react'
import { sceneStore } from '../../store/sceneStore'

/**
 * Pure GPU-composited radial studio backdrop adapting seamlessly to Cream and Espresso themes.
 */
export function AmbientBackdrop() {
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let rafId = 0
    let lastX = -1
    let lastOp = -1

    const syncSpotlight = () => {
      const el = glowRef.current
      if (el) {
        const x = sceneStore.spotlightX
        const op = sceneStore.spotlightOpacity
        if (Math.abs(x - lastX) > 0.08 || Math.abs(op - lastOp) > 0.008) {
          lastX = x
          lastOp = op
          const offsetVw = x - 50
          el.style.transform = `translate3d(${offsetVw.toFixed(2)}vw, 0, 0)`
          el.style.opacity = op.toFixed(3)
        }
      }
      rafId = window.requestAnimationFrame(syncSpotlight)
    }

    rafId = window.requestAnimationFrame(syncSpotlight)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-espresso transition-colors duration-300"
      aria-hidden="true"
    >
      {/* Pre-rendered warm studio glow moved solely via GPU translate3d */}
      <div
        ref={glowRef}
        className="absolute top-1/2 left-1/2 -ml-[52vmax] -mt-[52vmax] h-[104vmax] w-[104vmax] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, var(--theme-glow-1) 0%, var(--theme-glow-2) 32%, transparent 68%)',
        }}
      />

      {/* Right-side vertical architectural hairline rail */}
      <div className="hidden lg:block fixed top-0 bottom-0 right-14 w-px bg-hairline" />
    </div>
  )
}
