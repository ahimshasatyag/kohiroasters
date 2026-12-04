import { ORIGIN_SPECS } from '../../data/coffeeData'

export function OriginSection() {
  return (
    <section
      id="section-origin"
      className="relative min-h-screen lg:h-screen w-full flex items-end lg:items-center pt-16 pb-10 lg:py-16 px-5 sm:px-8 lg:pl-14 lg:pr-24 pointer-events-none"
    >
      {/* Mobile gradient scrim */}
      <div
        className="lg:hidden absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-espresso via-espresso/94 to-transparent pointer-events-none z-20"
        aria-hidden="true"
      />

      <div className="relative z-30 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left 4 cols: Numeral "2" + stacked "LET IT BLOOM" fully framed inside 100vh */}
        <div className="lg:col-span-4 flex flex-col justify-between lg:h-[68vh] py-2">
          <span className="font-display text-4xl sm:text-5xl font-normal text-milk/85 leading-none">
            2
          </span>

          <div className="mt-8 lg:mt-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-crema mb-2">
              01 / THE ORIGIN
            </p>
            <h2
              className="font-display font-semibold uppercase tracking-[-0.02em] text-milk leading-[0.88]"
              style={{ fontSize: 'clamp(2.6rem, 5.2vw, 4.8rem)' }}
            >
              LET IT
              <br />
              BLOOM
            </h2>
          </div>
        </div>

        {/* Center 4 cols: Open vertical stage for Terracotta V60 Dripper + Glass Carafe */}
        <div className="lg:col-span-4 min-h-[36vh] lg:min-h-[60vh]" />

        {/* Right 4 cols: Clean spacing away from kettle spout & V60 handle */}
        <div className="lg:col-span-4 pointer-events-auto lg:pl-8 lg:pt-14">
          <h3 className="font-display text-2xl sm:text-[1.75rem] font-medium leading-tight text-milk mb-2.5">
            Crafted at 1,600 Meters
            <br />
            Above Sea Level
          </h3>

          <p className="font-sans text-xs sm:text-[13px] leading-[1.68] text-clay mb-5">
            As fresh mountain-water meets newly roasted Gayo Highland grounds,
            trapped aromatics bloom cleanly through our ceramic V60 cone into
            crystal clarity.
          </p>

          <div className="grid grid-cols-2 border border-hairline bg-roast/55">
            {ORIGIN_SPECS.map((spec, idx) => {
              const borderClasses = [
                idx % 2 === 0 ? 'border-r border-hairline' : '',
                idx < 2 ? 'border-b border-hairline' : '',
              ].join(' ')

              return (
                <div
                  key={spec.label}
                  className={`p-3 sm:p-3.5 ${borderClasses}`}
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-clay mb-1">
                    {spec.label}
                  </p>
                  <p className="font-sans text-xs sm:text-[13px] font-medium text-milk">
                    {spec.value}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
