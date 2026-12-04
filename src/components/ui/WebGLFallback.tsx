import type { RoastVariant } from '../../types/coffee'

interface WebGLFallbackProps {
  variant: RoastVariant
}

export function WebGLFallback({ variant }: WebGLFallbackProps) {
  return (
    <div
      className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center p-6"
      role="img"
      aria-label={`KŌHĪ ${variant.productName} preview`}
    >
      <div className="relative flex flex-col items-center justify-center rounded-sm border border-hairline bg-roast/70 px-8 py-10 text-center backdrop-blur-md">
        <div
          className="mb-5 flex h-44 w-32 flex-col items-center justify-between rounded-sm border border-hairline p-4 shadow-2xl"
          style={{
            backgroundColor: variant.pouchColor,
            borderTopColor: variant.gussetColor,
            borderTopWidth: '6px',
          }}
        >
          <span
            className="font-display text-lg tracking-[0.2em]"
            style={{ color: variant.wordmarkColor }}
          >
            KŌHĪ
          </span>
          <div
            className="w-full rounded-[2px] px-2 py-2.5 text-left"
            style={{
              backgroundColor: variant.labelBgColor,
              color: variant.labelTextColor,
            }}
          >
            <p className="font-mono text-[8px] uppercase tracking-widest opacity-60">
              SINGLE ORIGIN
            </p>
            <p className="font-display text-xs font-semibold leading-tight mt-0.5">
              {variant.productName.replace(' — 250G', '')}
            </p>
            <p className="font-mono text-[7px] opacity-70 mt-1">
              {variant.altitude}
            </p>
          </div>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-clay">
          Interactive 3D WebGL unavailable on this browser
        </p>
      </div>
    </div>
  )
}
