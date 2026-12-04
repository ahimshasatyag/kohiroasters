import { useEffect, useRef } from 'react'
import { SECTIONS } from '../../data/coffeeData'
import { subscribeScrollProgress } from '../../store/sceneStore'

interface SideDotRailProps {
  activeIndex: number
  onSelectSection: (sectionId: string) => void
}

export function SideDotRail({
  activeIndex,
  onSelectSection,
}: SideDotRailProps) {
  const fillRef = useRef<HTMLDivElement>(null)
  const currentMeta = SECTIONS[activeIndex] ?? SECTIONS[0]

  // Update progress fill bar directly via GPU scaleY without React re-renders
  useEffect(() => {
    return subscribeScrollProgress((ratio) => {
      if (fillRef.current) {
        fillRef.current.style.transform = `translateX(-50%) scaleY(${ratio.toFixed(4)})`
      }
    })
  }, [])

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-2 sm:right-4 lg:right-0 top-1/2 -translate-y-1/2 z-50 lg:w-14 flex flex-col items-center pointer-events-auto select-none"
    >
      <div className="relative flex flex-col items-center gap-7 py-2">
        {/* Background vertical rail spine */}
        <div
          className="absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-px bg-hairline pointer-events-none"
          aria-hidden="true"
        />

        {/* Copper progress fill line (GPU-accelerated scaleY) */}
        <div
          ref={fillRef}
          className="absolute top-3 bottom-3 left-1/2 w-[1.5px] bg-crema origin-top pointer-events-none will-change-transform"
          style={{ transform: 'translateX(-50%) scaleY(0)' }}
          aria-hidden="true"
        />

        {SECTIONS.map((section, idx) => {
          const isActive = idx === activeIndex
          const isPassed = idx < activeIndex

          return (
            <div key={section.id} className="relative flex items-center group">
              {/* Hover tooltip (desktop/tablet) */}
              <div
                className="pointer-events-none hidden sm:flex items-center gap-2 absolute right-8 lg:right-9 whitespace-nowrap rounded-sm border border-hairline bg-roast/95 px-2.5 py-1 opacity-0 translate-x-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-lg"
                aria-hidden="true"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-crema">
                  {section.index}
                </span>
                <span className="font-mono text-[10px] tracking-[0.18em] text-milk">
                  {section.label}
                </span>
              </div>

              {/* Index number beside dot matching mockup */}
              <span
                className={`hidden lg:block absolute right-6 font-mono text-[9px] tracking-[0.16em] transition-colors duration-200 pointer-events-none ${
                  isActive ? 'text-crema-light font-semibold' : 'text-clay/45'
                }`}
                aria-hidden="true"
              >
                {section.index}
              </span>

              <button
                type="button"
                onClick={() => onSelectSection(section.id)}
                aria-label={`Jump to section ${section.index} ${section.label}`}
                aria-current={isActive ? 'location' : undefined}
                className="relative flex h-6 w-6 items-center justify-center focus:outline-none focus-visible:ring-1 focus-visible:ring-crema rounded-full cursor-pointer"
              >
                {isActive && (
                  <>
                    <span className="absolute h-4 w-4 rounded-full border border-crema/70 animate-pulse-ring" />
                    <span className="absolute h-3.5 w-3.5 rounded-full border border-crema/90" />
                  </>
                )}

                <span
                  className={`relative rounded-full transition-all duration-200 ${
                    isActive
                      ? 'h-2 w-2 bg-crema-light shadow-[0_0_10px_rgba(200,125,85,0.85)]'
                      : isPassed
                        ? 'h-1.5 w-1.5 bg-crema/70 group-hover:bg-crema-light'
                        : 'h-1.5 w-1.5 bg-clay/40 group-hover:bg-milk'
                  }`}
                />
              </button>
            </div>
          )
        })}
      </div>

      {/* Rotated subtle vertical section marker */}
      <div
        className="hidden lg:flex flex-col items-center gap-2 mt-6 pointer-events-none"
        aria-hidden="true"
      >
        <span className="h-6 w-px bg-hairline" />
        <span className="writing-vertical font-mono text-[8px] tracking-[0.3em] text-clay/55 uppercase">
          {currentMeta.shortLabel}
        </span>
      </div>
    </nav>
  )
}
