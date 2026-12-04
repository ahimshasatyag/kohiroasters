import { useState } from 'react'
import { ArrowRight, Minus, Plus, RotateCw } from 'lucide-react'
import { GRIND_SIZES, ROAST_VARIANT_LIST } from '../../data/coffeeData'
import { resetSceneRotation } from '../../store/sceneStore'
import type {
  GrindSize,
  RoastVariant,
  RoastVariantId,
} from '../../types/coffee'
import { formatIDR } from '../../utils/format'
import { DragStageZone } from '../ui/DragStageZone'

interface ConfiguratorSectionProps {
  selectedVariant: RoastVariant
  onSelectVariant: (variantId: RoastVariantId) => void
  onAddToCart: (
    variantId: RoastVariantId,
    grindSize: GrindSize,
    quantity: number,
  ) => void
}

export function ConfiguratorSection({
  selectedVariant,
  onSelectVariant,
  onAddToCart,
}: ConfiguratorSectionProps) {
  const [grindSize, setGrindSize] = useState<GrindSize>('Whole Bean')
  const [quantity, setQuantity] = useState<number>(1)

  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1))
  const handleIncrement = () => setQuantity((q) => Math.min(20, q + 1))

  return (
    <section
      id="section-shop"
      className="relative min-h-screen lg:h-screen w-full border-t border-b border-hairline flex items-end lg:items-center py-12 lg:py-16 px-5 sm:px-8 lg:pl-14 lg:pr-24 pointer-events-none"
    >
      {/* Mobile gradient scrim */}
      <div
        className="lg:hidden absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-espresso via-espresso/95 to-transparent pointer-events-none z-20"
        aria-hidden="true"
      />

      <div className="relative z-30 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* Left 6 cols: Open Interactive 360° KŌHĪ Coffee Pouch Stage (no border box) */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="relative w-full max-w-lg h-[38vh] lg:h-[62vh]">
            <DragStageZone
              className="w-full h-full flex flex-col items-center justify-end pb-5"
              ariaLabel="Interactive 360 degree product rotation area. Drag left or right to rotate the coffee pouch."
            >
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-clay">
                &lt; DRAG TO ROTATE 360° &gt;
              </span>
            </DragStageZone>

            <button
              type="button"
              onClick={resetSceneRotation}
              aria-label="Reset 3D pouch rotation angle"
              title="Reset angle"
              className="pointer-events-auto absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-espresso/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-clay transition-colors hover:border-crema hover:text-milk cursor-pointer"
            >
              <RotateCw className="h-3 w-3" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          </div>
        </div>

        {/* Right 6 cols: Real-Time Roast Configurator */}
        <div className="lg:col-span-6 pointer-events-auto max-w-md">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-display text-3xl text-milk/70">4</span>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-crema">
              03 / SELECT YOUR ROAST
            </p>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-[0.01em] text-milk leading-tight">
            {selectedVariant.productName}
          </h2>

          <p className="font-mono text-2xl font-medium tracking-[0.04em] text-milk mt-2 mb-2">
            {formatIDR(selectedVariant.price)}
          </p>

          <p className="font-sans text-xs sm:text-sm text-clay mb-6">
            {selectedVariant.subtitle}
          </p>

          {/* Roast Variant Radio Selector */}
          <div className="mb-7">
            <div
              className="flex flex-wrap items-center gap-5"
              role="radiogroup"
              aria-label="Select roast variant"
            >
              {ROAST_VARIANT_LIST.map((variant) => {
                const active = variant.id === selectedVariant.id
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectVariant(variant.id)}
                    className={`group inline-flex items-center gap-2 font-sans text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-crema ${
                      active ? 'text-milk' : 'text-clay hover:text-milk'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                        active
                          ? 'border-crema'
                          : 'border-clay/50 group-hover:border-milk/60'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full transition-transform ${
                          active ? 'scale-100 bg-crema' : 'scale-0 bg-transparent'
                        }`}
                      />
                    </span>
                    <span>{variant.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* GRIND SIZE Segmented Control */}
          <div className="mb-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-clay mb-2.5">
              GRIND SIZE
            </p>
            <div
              className="grid grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Select grind size"
            >
              {GRIND_SIZES.map((size) => {
                const active = grindSize === size
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setGrindSize(size)}
                    className={`rounded-full border py-2.5 px-2 font-mono text-[11px] tracking-[0.06em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-crema ${
                      active
                        ? 'border-btn-bg bg-btn-bg text-btn-ink font-semibold'
                        : 'border-hairline bg-roast/70 text-clay hover:border-crema hover:text-milk'
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* QUANTITY + ADD TO CART */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-clay mb-2.5">
              QUANTITY
            </p>
            <div className="flex flex-col sm:flex-row items-stretch gap-3">
              <div className="inline-flex items-center justify-between border border-hairline bg-roast/70 rounded-full sm:w-32 px-1">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-9 items-center justify-center text-clay transition-colors hover:text-milk disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span
                  className="font-mono text-sm font-medium text-milk"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={quantity >= 20}
                  aria-label="Increase quantity"
                  className="flex h-11 w-9 items-center justify-center text-clay transition-colors hover:text-milk disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddToCart(selectedVariant.id, grindSize, quantity)
                }
                className="flex-1 inline-flex h-11 items-center justify-center gap-2.5 rounded-full bg-btn-bg px-6 font-mono text-xs font-medium uppercase tracking-[0.2em] text-btn-ink transition-opacity hover:opacity-90 cursor-pointer"
              >
                <span>ADD TO CART</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
