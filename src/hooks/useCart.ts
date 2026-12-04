import { useCallback, useMemo, useState } from 'react'
import { ROAST_VARIANTS } from '../data/coffeeData'
import type { CartItem, GrindSize, RoastVariantId } from '../types/coffee'

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const addItem = useCallback(
    (variantId: RoastVariantId, grindSize: GrindSize, quantity: number) => {
      const variant = ROAST_VARIANTS[variantId]
      const key = `${variantId}__${grindSize}`

      setItems((prev) => {
        const existing = prev.find((item) => item.key === key)
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item,
          )
        }
        return [
          ...prev,
          {
            key,
            variantId,
            productName: variant.productName,
            variantLabel: variant.label,
            grindSize,
            unitPrice: variant.price,
            quantity,
            pouchColor: variant.pouchColor,
            gussetColor: variant.gussetColor,
          },
        ]
      })
    },
    [],
  )

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  return {
    items,
    isOpen,
    setIsOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    subtotal,
  }
}
