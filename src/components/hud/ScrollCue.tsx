import { ArrowDown } from 'lucide-react'

interface ScrollCueProps {
  hidden: boolean
  onScrollNext: () => void
}

export function ScrollCue({ hidden, onScrollNext }: ScrollCueProps) {
  return (
    <button
      type="button"
      onClick={onScrollNext}
      aria-label="Scroll down to explore the origin"
      className={`fixed bottom-6 left-5 sm:left-8 lg:left-12 z-50 inline-flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-clay transition-all duration-500 hover:text-crema-light cursor-pointer ${
        hidden
          ? 'opacity-0 translate-y-2 pointer-events-none'
          : 'opacity-100 translate-y-0 pointer-events-auto'
      }`}
    >
      <ArrowDown className="h-3.5 w-3.5 text-crema animate-float-cue" />
      <span>SCROLL TO BREW</span>
    </button>
  )
}
