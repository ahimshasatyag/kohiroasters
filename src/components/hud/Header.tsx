import { ShoppingBag } from 'lucide-react'
import { ThemeToggle } from '../ui/ThemeToggle'

interface HeaderProps {
  cartCount: number
  isDarkTheme: boolean
  onToggleTheme: (origin: { x: number; y: number }) => void
  onOpenCart: () => void
  onNavigateSection: (sectionId: string) => void
}

/**
 * Minimal Global Top HUD (PRD FR-HUD-01):
 * No conventional top navbar links — navigation is handled cleanly by SideDotRail (01-05).
 * Displays only the KŌHĪ / ROASTERS wordmark (left), 3D LIVE badge, animated Light/Dark switch, and CART (n) (right).
 */
export function Header({
  cartCount,
  isDarkTheme,
  onToggleTheme,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="flex h-16 items-center justify-between px-5 sm:px-8 lg:pl-14 lg:pr-20">
        {/* Left Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('section-hero')}
          className="pointer-events-auto group flex items-center gap-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-crema cursor-pointer"
          aria-label="KŌHĪ ROASTERS — Scroll to top"
        >
          <span className="font-display text-xl font-semibold tracking-[0.14em] text-milk transition-colors group-hover:text-crema">
            KŌHĪ
          </span>
          <span className="font-mono text-[10px] text-crema/70">/</span>
          <span className="font-mono text-[10px] tracking-[0.22em] text-clay transition-colors group-hover:text-milk">
            ROASTERS
          </span>
        </button>

        {/* Right Minimal HUD: 3D LIVE badge (desktop) + Animated Light/Dark Toggle + CART (n) */}
        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-4">
          <div
            className="hidden md:inline-flex items-center gap-2 rounded-full border border-hairline bg-espresso/80 px-2.5 py-1"
            aria-label="Interactive 3D WebGL scene live"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crema opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-crema" />
            </span>
            <span className="font-mono text-[9px] tracking-[0.22em] text-clay">
              3D LIVE
            </span>
          </div>

          <ThemeToggle isDarkTheme={isDarkTheme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-full bg-btn-bg px-4 py-1.5 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-btn-ink transition-opacity hover:opacity-88 focus:outline-none focus-visible:ring-1 focus-visible:ring-crema cursor-pointer"
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>CART ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  )
}
