import { useEffect, useMemo } from 'react'
import type { CartItem } from '../types/checkout.types'

export function useCartDialog(items: CartItem[], onClose: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const total = useMemo(
    () => items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),
    [items],
  )

  return { total }
}
