import { useEffect, useRef } from 'react'
import { sceneStore } from '../../store/sceneStore'

interface AnnotationsLayerProps {
  isMobile: boolean
}

const PIN_KEYS = ['crema', 'valve', 'oils'] as const

const PIN_METADATA: Record<
  (typeof PIN_KEYS)[number],
  { title: string }
> = {
  crema: { title: 'Golden Crema Layer' },
  valve: { title: 'Velvety Microfoam' },
  oils: { title: 'Roasted Arabica Oils' },
}

export function AnnotationsLayer({ isMobile }: AnnotationsLayerProps) {
  const pinRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    if (isMobile) return

    let rafId = 0
    const lastState: Record<string, { x: number; y: number; op: number }> = {
      crema: { x: -1, y: -1, op: -1 },
      valve: { x: -1, y: -1, op: -1 },
      oils: { x: -1, y: -1, op: -1 },
    }

    const syncPins = () => {
      for (const key of PIN_KEYS) {
        const el = pinRefs.current[key]
        const pt = sceneStore.annotations[key]
        const prev = lastState[key]
        if (!el || !pt || !prev) continue

        const nextOp = pt.visible && pt.opacity > 0.01 ? pt.opacity : 0
        if (nextOp === 0) {
          if (prev.op !== 0) {
            prev.op = 0
            el.style.opacity = '0'
            el.style.transform = 'translate3d(-9999px, -9999px, 0)'
          }
          continue
        }

        if (
          Math.abs(pt.x - prev.x) > 0.25 ||
          Math.abs(pt.y - prev.y) > 0.25 ||
          Math.abs(nextOp - prev.op) > 0.01
        ) {
          prev.x = pt.x
          prev.y = pt.y
          prev.op = nextOp
          el.style.opacity = nextOp.toFixed(3)
          el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`
        }
      }
      rafId = window.requestAnimationFrame(syncPins)
    }

    rafId = window.requestAnimationFrame(syncPins)
    return () => window.cancelAnimationFrame(rafId)
  }, [isMobile])

  if (isMobile) return null

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {PIN_KEYS.map((key) => {
        const meta = PIN_METADATA[key]
        return (
          <div
            key={key}
            ref={(el) => {
              pinRefs.current[key] = el
            }}
            style={{
              opacity: 0,
              transform: 'translate3d(-9999px, -9999px, 0)',
            }}
            className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-espresso bg-crema shadow-md" />
              </span>

              <span className="h-px w-4 bg-crema/80" />

              <div className="rounded-full border border-hairline bg-espresso/95 px-3 py-1 shadow-lg">
                <p className="font-mono text-[10px] tracking-[0.12em] text-milk whitespace-nowrap">
                  <span className="text-crema mr-1.5">↔</span>
                  {meta.title}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
