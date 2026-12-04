import { useState } from 'react'
import { SECTIONS } from '../../data/coffeeData'

interface FooterSectionProps {
  onNavigateSection: (sectionId: string) => void
  onSubscribe: (email: string) => void
}

export function FooterSection({
  onNavigateSection,
  onSubscribe,
}: FooterSectionProps) {
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) return
    onSubscribe(trimmed)
    setEmail('')
  }

  return (
    <footer
      id="section-footer"
      className="relative z-30 min-h-[70vh] w-full bg-espresso flex flex-col justify-between pt-20 pb-10 px-5 sm:px-8 lg:pl-12 lg:pr-20 pointer-events-auto"
    >
      <div className="w-full max-w-7xl mx-auto">
        {/* Large Editorial Headline matching mockup */}
        <div className="pb-12 mb-12 border-b border-hairline">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.85rem] font-normal uppercase leading-[1.05] tracking-[0.02em] text-milk max-w-3xl">
            READY TO ELEVATE YOUR MORNING RITUAL?
          </h2>
        </div>

        {/* Newsletter Bar + 3-column Info matching mockup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-hairline items-start">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-stretch border border-hairline bg-roast/60 rounded-[2px] focus-within:border-crema transition-colors"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email..."
                className="flex-1 bg-transparent px-4 py-3 font-mono text-xs text-milk placeholder:text-clay/60 focus:outline-none"
              />
              <button
                type="submit"
                className="border-t sm:border-t-0 sm:border-l border-hairline px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-milk transition-colors hover:bg-crema hover:text-espresso cursor-pointer"
              >
                | SUBSCRIBE |
              </button>
            </form>
            <p className="font-sans text-xs text-clay/80 mt-3 leading-relaxed">
              Seasonal micro-lot dispatches &amp; private cupping invitations.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8 lg:pl-10">
            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-milk mb-3.5">
                ROASTERY &amp; BAR
              </h3>
              <address className="not-italic font-sans text-xs sm:text-sm leading-relaxed text-clay space-y-1.5">
                <p>
                  Jl. Kemang Raya No. 48
                  <br />
                  Jakarta Selatan, 12730
                </p>
                <p className="font-mono text-[10px] text-crema-light/90 pt-1">
                  TUE – SUN · 07:00 – 20:00
                </p>
              </address>
            </div>

            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-milk mb-3.5">
                MENU
              </h3>
              <ul className="space-y-2">
                {SECTIONS.slice(0, 4).map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => onNavigateSection(section.id)}
                      className="font-sans text-xs sm:text-sm text-clay transition-colors hover:text-crema-light cursor-pointer"
                    >
                      {section.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-milk mb-3.5">
                CONNECT
              </h3>
              <ul className="space-y-2 font-sans text-xs sm:text-sm text-clay">
                <li>
                  <a
                    href="mailto:roastery@kohiroasters.id"
                    className="transition-colors hover:text-crema-light"
                  >
                    roastery@kohiroasters.id
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:wholesale@kohiroasters.id"
                    className="transition-colors hover:text-crema-light"
                  >
                    Wholesale &amp; Cafe B2B
                  </a>
                </li>
                <li className="font-mono text-[11px] text-clay/80">
                  @kohiroasters.id
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-clay/65">
        <p>© 2026 KŌHĪ / ROASTERS. ALL RIGHTS RESERVED.</p>
        <p>GAYO HIGHLAND · SINGLE ORIGIN SPECIALTY</p>
      </div>
    </footer>
  )
}
