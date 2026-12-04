import { useEffect, useRef, useState } from 'react'
import {
  FLAVOR_NOTES,
  MOBILE_TASTING_CALLOUTS,
  SENSORY_METRICS,
} from '../../data/coffeeData'

export function TastingSection() {
  const [activeNoteId, setActiveNoteId] = useState(FLAVOR_NOTES[0].id)
  const [barsVisible, setBarsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  const activeNote =
    FLAVOR_NOTES.find((note) => note.id === activeNoteId) ?? FLAVOR_NOTES[0]

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setBarsVisible(true)
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="section-tasting"
      className="relative min-h-screen lg:h-screen w-full flex items-end lg:items-center pt-16 pb-10 lg:py-16 px-5 sm:px-8 lg:pl-14 lg:pr-24 pointer-events-none"
    >
      {/* Mobile gradient scrim */}
      <div
        className="lg:hidden absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-espresso via-espresso/95 to-transparent pointer-events-none z-20"
        aria-hidden="true"
      />

      <div className="relative z-30 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left 6 cols: Open stage for Pouring Carafe + Ribbons + Rosetta Latte Art Cup */}
        <div className="lg:col-span-6 flex flex-col items-start justify-between min-h-[36vh] lg:h-[68vh] py-2">
          <span className="font-display text-4xl sm:text-5xl font-normal text-milk/85 leading-none">
            3
          </span>
          <p className="hidden lg:block font-mono text-[10px] uppercase tracking-[0.26em] text-clay">
            3D ANNOTATIONS · SWIRL TO CREMA
          </p>
        </div>

        {/* Right 6 cols: Compact, clean Tasting Profile that never overflows 100vh */}
        <div className="lg:col-span-6 pointer-events-auto lg:pl-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-crema mb-2">
            02 / TASTING PROFILE
          </p>

          <h2
            className="font-display font-semibold uppercase tracking-[-0.02em] text-milk leading-[0.88] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 4.4rem)' }}
          >
            MAKE TIME
            <br />
            TASTE BETTER
          </h2>

          {/* Sensory Progress Bars */}
          <div className="space-y-3.5 mb-5 max-w-md">
            {SENSORY_METRICS.map((metric, idx) => {
              const pct = (metric.score / metric.max) * 100
              return (
                <div key={metric.label}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-milk">
                      {metric.label}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-clay">
                      {metric.score}/{metric.max}
                    </span>
                  </div>
                  <div className="h-[5px] w-full overflow-hidden rounded-full bg-roast border border-hairline">
                    <div
                      className="h-full rounded-full bg-crema transition-all duration-900 ease-out"
                      style={{
                        width: barsVisible ? `${pct}%` : '0%',
                        transitionDelay: `${idx * 120}ms`,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Interactive Flavor Pills */}
          <div
            className="flex flex-wrap gap-2 mb-4"
            role="tablist"
            aria-label="Flavor tasting notes"
          >
            {FLAVOR_NOTES.map((note) => {
              const isActive = note.id === activeNote.id
              return (
                <button
                  key={note.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`rounded-full border px-3.5 py-1 font-mono text-[10px] tracking-[0.08em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-crema ${
                    isActive
                      ? 'border-btn-bg bg-btn-bg text-btn-ink font-medium'
                      : 'border-hairline bg-roast/70 text-clay hover:border-crema hover:text-milk'
                  }`}
                >
                  {note.name}
                </button>
              )
            })}
          </div>

          {/* Dynamic Flavor Description */}
          <div className="max-w-md border-l-2 border-crema/70 pl-4 py-0.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-crema mb-1">
              {activeNote.intensity}
            </p>
            <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-clay mb-1">
              {activeNote.description}
            </p>
            <p className="font-mono text-[9px] tracking-[0.1em] text-clay/80">
              {activeNote.pairing}
            </p>
          </div>

          {/* Mobile-only sensory callouts summary */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:hidden">
            {MOBILE_TASTING_CALLOUTS.map((item) => (
              <div
                key={item.title}
                className="rounded-sm border border-hairline bg-roast/85 p-3"
              >
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-crema mb-1">
                  {item.title}
                </p>
                <p className="font-sans text-xs leading-snug text-clay">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
