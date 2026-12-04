import { useEffect } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import type { CartItem } from '../../types/coffee'
import { formatIDR } from '../../utils/format'

interface CartDrawerProps {
  isOpen: boolean
  items: CartItem[]
  totalCount: number
  subtotal: number
  onClose: () => void
  onUpdateQuantity: (key: string, delta: number) => void
  onRemoveItem: (key: string) => void
  onCheckout: () => void
  onBrowseRoasts: () => void
}

export function CartDrawer({
  isOpen,
  items,
  totalCount,
  subtotal,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onBrowseRoasts,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      {/* Dimmed blur backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-espresso/75 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-roast shadow-2xl animate-slide-in-right">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-crema">
              KŌHĪ / ROASTERS
            </p>
            <h2 className="font-display text-2xl text-milk mt-0.5">
              Your Selection ({totalCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-hairline text-clay transition-colors hover:border-crema hover:text-milk cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-hairline bg-espresso">
                <ShoppingBag className="h-5 w-5 text-crema" strokeWidth={1.5} />
              </div>
              <p className="font-display text-2xl text-milk mb-2">
                Your bag is empty
              </p>
              <p className="font-sans text-sm text-clay max-w-xs leading-relaxed mb-6">
                Select your preferred Gayo Highland roast profile and grind size
                to begin your morning ritual.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onBrowseRoasts()
                }}
                className="inline-flex items-center gap-2 rounded-[2px] border border-crema px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-crema-light transition-colors hover:bg-crema hover:text-espresso cursor-pointer"
              >
                <span>SELECT YOUR ROAST</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {items.map((item) => (
                <li key={item.key} className="py-5 first:pt-1">
                  <div className="flex gap-4">
                    {/* Miniature pouch swatch */}
                    <div
                      className="flex h-20 w-14 shrink-0 flex-col items-center justify-between rounded-[2px] border border-hairline p-1.5"
                      style={{
                        backgroundColor: item.pouchColor,
                        borderTopColor: item.gussetColor,
                        borderTopWidth: '4px',
                      }}
                      aria-hidden="true"
                    >
                      <span className="font-display text-[9px] tracking-widest text-milk/85">
                        KŌHĪ
                      </span>
                      <span
                        className="h-1.5 w-6 rounded-full"
                        style={{ backgroundColor: item.gussetColor }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-lg text-milk leading-snug">
                            {item.productName}
                          </h3>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-clay mt-0.5">
                            {item.variantLabel} · {item.grindSize}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.productName} (${item.grindSize}) from cart`}
                          className="p-1 text-clay/70 transition-colors hover:text-crema-light cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="inline-flex items-center border border-hairline bg-espresso rounded-[2px]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity for ${item.productName}`}
                            className="flex h-7 w-7 items-center justify-center text-clay hover:text-milk cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs text-milk">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label={`Increase quantity for ${item.productName}`}
                            className="flex h-7 w-7 items-center justify-center text-clay hover:text-milk cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="font-mono text-xs font-medium text-milk">
                          {formatIDR(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="border-t border-hairline bg-espresso/85 px-6 py-5">
            <div className="space-y-2 mb-5">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-clay">
                <span>SHIPPING (JABODETABEK)</span>
                <span className="text-crema-light">COMPLIMENTARY</span>
              </div>
              <div className="flex items-baseline justify-between pt-2 border-t border-hairline">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-milk">
                  SUBTOTAL
                </span>
                <span className="font-mono text-lg font-semibold text-milk">
                  {formatIDR(subtotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="flex w-full items-center justify-center gap-2.5 rounded-full bg-btn-bg py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-btn-ink transition-opacity hover:opacity-90 cursor-pointer"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
