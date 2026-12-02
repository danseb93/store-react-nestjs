import type { Product } from '../types/product.types'

export interface ProductDetailsDialogProps {
  productId: string
  onClose: () => void
  onAddToCart: (product: Product) => void
}

export interface ProductDetailsProps {
  product: Product
  onAddToCart: (product: Product) => void
}

export type SortOrder = 'newest' | 'price-low' | 'price-high'
