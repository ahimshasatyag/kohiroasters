import { useEffect, useState } from 'react'

interface PreloaderProps {
  sceneReady: boolean
}

function getLoadingStageText(percent: number): string {
  if (percent < 32) return 'SELECTING GAYO HIGHLAND MICRO-LOT'
  if (percent < 68) return 'ROASTING SINGLE ORIGIN BEANS'
  if (percent < 96) return 'PREPARING 3D BREW STUDIO'
  return 'READY TO POUR'
}

export function Preloader({ sceneReady }: PreloaderProps) {
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const minDuration = prefersReduced ? 350 : 1450
    const startTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const rawT = Math.min(1, elapsed / minDuration)
      // Smooth cubic ease-out curve from 0 -> 100
      const eased = 1 - Math.pow(1 - rawT, 3)

      // Cap at 92% if WebGL scene isn't initialized yet; otherwise complete smoothly to 100%
      const maxAllowed = sceneReady ? 100 : 92
      const nextValue = Math.min(maxAllowed, Math.round(eased * 100))
      setProgress(nextValue)

      if (nextValue < 100) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [sceneReady])

  useEffect(() => {
    if (progress < 100 || !sceneReady) return

    const exitTimer = window.setTimeout(() => {
      setExiting(true)
    }, 220)

    const unmountTimer = window.setTimeout(() => {
      setDismissed(true)
    }, 820)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(unmountTimer)
    }
  }, [progress, sceneReady])

  if (dismissed) return null

  const formattedPercent = String(progress).padStart(2, '0')
  const stageText = getLoadingStageText(progress)

  return (
    <div
      className={`fixed inset-0 z-[90] flex flex-col justify-between bg-espresso px-6 sm:px-12 lg:px-16 py-10 transition-all duration-600 ease-in-out ${
        exiting
          ? '-translate-y-4 opacity-0 pointer-events-none'
          : 'translate-y-0 opacity-100'
      }`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      aria-label="Loading KŌHĪ Roasters 3D experience"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl font-semibold tracking-[0.16em] text-milk">
            KŌHĪ
          </span>
          <span className="font-mono text-[10px] text-crema/70">/</span>
          <span className="font-mono text-[10px] tracking-[0.24em] text-clay">
            ROASTERS
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-clay">
          EST. 2026 · ACEH TENGAH
        </span>
      </div>

      {/* Center Editorial Display + Dynamic Text + Full Progress Line */}
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-crema mb-2">
              {stageText}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[0.02em] text-milk leading-none">
              WAKE THE BEANS
            </h2>
          </div>

          <span className="font-display text-5xl sm:text-7xl font-normal leading-none tracking-tight text-milk tabular-nums">
            {formattedPercent}
            <span className="text-2xl sm:text-3xl text-crema ml-0.5">%</span>
          </span>
        </div>

        {/* Sleek 0% -> 100% Horizontal Line Progress */}
        <div className="relative h-[2px] w-full bg-hairline overflow-hidden">
          <div
            className="h-full bg-crema transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-clay/80">
          <span>SINGLE ORIGIN · 1,600 MASL</span>
          <span>{progress}% / 100%</span>
        </div>
      </div>

      {/* Bottom Micro Metadata */}
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-clay/70">
        <span>SMALL BATCH ARTISAN COFFEE</span>
        <span>INTERACTIVE 3D EXPERIENCE</span>
      </div>
    </div>
  )
}
