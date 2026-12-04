import { ArrowRight } from 'lucide-react'

interface HeroSectionProps {
  onExploreRoast: () => void
}

export function HeroSection({ onExploreRoast }: HeroSectionProps) {
  return (
    <section
      id="section-hero"
      className="relative min-h-screen lg:h-screen w-full flex flex-col justify-center pt-16 pb-8 px-5 sm:px-8 lg:pl-14 lg:pr-24 pointer-events-none"
    >
      <div className="relative z-30 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left 4 cols: Bold stacked editorial serif "WAKE THE BEANS" matching video frame 00:00 */}
        <div className="lg:col-span-4 flex flex-col justify-between lg:min-h-[64vh] py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-crema mb-3">
              SINGLE ORIGIN · EST. 2026
            </p>
            <h1
              className="font-display font-semibold uppercase tracking-[-0.02em] text-milk leading-[0.88]"
              style={{ fontSize: 'clamp(3.3rem, 7.2vw, 6.4rem)' }}
            >
              WAKE
              <br />
              THE
              <br />
              BEANS
            </h1>
          </div>

          <div className="mt-8 lg:mt-0 border-t border-hairline pt-4 max-w-[220px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-milk">
              GAYO HIGHLAND
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay mt-0.5">
              1,600 MASL · WASHED PROCESS
            </p>
          </div>
        </div>

        {/* Center 4 cols: Open stage for the Giant 3D Splitting Coffee Bean + Glass Portafilter */}
        <div className="lg:col-span-4 min-h-[42vh] lg:min-h-[68vh]" />

        {/* Right 4 cols: Numeral "1" + "Specialty Coffee" editorial copy + dark pill CTA matching video */}
        <div className="lg:col-span-4 flex flex-col justify-center lg:pl-6 pointer-events-auto">
          <span className="font-display text-5xl sm:text-6xl font-normal text-milk/85 leading-none mb-4">
            1
          </span>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-crema mb-1.5">
            SMALL BATCH ARTISAN ROASTERY
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-milk mb-3">
            Specialty Coffee
          </h2>
          <p className="font-sans text-sm leading-[1.7] text-clay mb-6 max-w-sm">
            Hand-harvested Arabica Abyssinia from the volcanic highlands of
            Central Aceh. Scroll down to watch our fresh beans crack, bloom, and
            pour into a velvety single-origin extraction.
          </p>

          <div>
            <button
              type="button"
              onClick={onExploreRoast}
              className="group inline-flex items-center gap-2.5 rounded-full bg-btn-bg px-6 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-btn-ink transition-all duration-250 hover:opacity-90 focus:outline-none focus-visible:ring-1 focus-visible:ring-crema cursor-pointer"
            >
              <span>EXPLORE THE ROAST</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-250 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
