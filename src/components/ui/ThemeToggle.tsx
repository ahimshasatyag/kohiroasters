import { Moon, Sun } from 'lucide-react'

interface ThemeToggleProps {
  isDarkTheme: boolean
  onToggle: (origin: { x: number; y: number }) => void
}

/**
 * Unified Single-Button Light / Dark Mode Toggle:
 * - Single compact pill button toggling between LIGHT and DARK mode
 * - Smooth Tailwind CSS Sun <-> Moon rotational crossfade
 * - Vertical sliding text swap (LIGHT <-> DARK) + GPU View Transitions ripple
 */
export function ThemeToggle({ isDarkTheme, onToggle }: ThemeToggleProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    onToggle({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isDarkTheme}
      aria-label={
        isDarkTheme
          ? 'Dark mode active. Click to switch to Light mode'
          : 'Light mode active. Click to switch to Dark mode'
      }
      className="group relative inline-flex h-8 items-center gap-2 rounded-full border border-hairline bg-roast/90 px-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-milk shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-crema hover:bg-roast focus:outline-none focus-visible:ring-1 focus-visible:ring-crema cursor-pointer select-none"
    >
      {/* Overlapping Sun & Moon icons morphing smoothly in place */}
      <span className="relative flex h-3.5 w-3.5 items-center justify-center">
        <Sun
          className={`absolute h-3.5 w-3.5 text-crema transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDarkTheme
              ? '-rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100'
          }`}
          strokeWidth={1.9}
        />
        <Moon
          className={`absolute h-3.5 w-3.5 text-crema transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDarkTheme
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-0 opacity-0'
          }`}
          strokeWidth={1.9}
        />
      </span>

      {/* Smooth vertical sliding label swap */}
      <span className="relative hidden sm:inline-flex h-3.5 w-10 items-center overflow-hidden">
        <span
          className={`absolute inset-x-0 text-left leading-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDarkTheme
              ? '-translate-y-full opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          LIGHT
        </span>
        <span
          className={`absolute inset-x-0 text-left leading-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDarkTheme
              ? 'translate-y-0 opacity-100'
              : 'translate-y-full opacity-0'
          }`}
        >
          DARK
        </span>
      </span>
    </button>
  )
}
