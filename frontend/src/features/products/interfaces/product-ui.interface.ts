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

export interface ProductCardProps {
  product: Product
  index: number
  onSelect: (product: Product) => void
  onAddToCart: (product: Product) => void
}

export interface ProductFiltersProps {
  onApply: (filters: import('../types/product.types').ProductFilters) => void
  onClear: () => void
  hasFilters: boolean
}

export type SortOrder = 'newest' | 'price-low' | 'price-high'
