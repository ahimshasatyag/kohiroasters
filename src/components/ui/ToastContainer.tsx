import { Check, Info, X } from 'lucide-react'
import type { ToastMessage } from '../../types/coffee'

interface ToastContainerProps {
  toasts: ToastMessage[]
  onDismiss: (id: number) => void
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-5 right-5 sm:right-20 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 rounded-[2px] border border-crema/50 bg-roast/95 px-4 py-3.5 shadow-[0_14px_36px_rgba(0,0,0,0.65)] backdrop-blur-md animate-toast-in"
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-crema/20 text-crema-light">
            {toast.tone === 'info' ? (
              <Info className="h-3 w-3" />
            ) : (
              <Check className="h-3 w-3" />
            )}
          </span>

          <div className="flex-1 min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-milk">
              {toast.title}
            </p>
            {toast.description && (
              <p className="font-sans text-xs text-clay mt-0.5 leading-snug">
                {toast.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-clay/70 hover:text-milk cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
