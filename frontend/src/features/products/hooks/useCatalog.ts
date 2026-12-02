import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CartItem } from '../../checkout/types/checkout.types'
import type { SortOrder } from '../interfaces/product-ui.interface'
import type { Product, ProductFilters } from '../types/product.types'
import { useProducts } from './useProducts'
import { PRODUCTS_PAGE_SIZE } from '../config/products.config'

const CART_STORAGE_KEY = 'nube-market-cart'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStoredProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' && typeof value.name === 'string' &&
    typeof value.description === 'string' && typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) && value.quantity >= 0 &&
    typeof value.price === 'number' && Number.isFinite(value.price) &&
    Array.isArray(value.images) && value.images.every((image) => typeof image === 'string') &&
    typeof value.createdAt === 'string' && typeof value.updatedAt === 'string'
}

function isStoredCartItem(value: unknown): value is CartItem {
  if (!isRecord(value) || !isStoredProduct(value.product)) return false
  return typeof value.quantity === 'number' && Number.isInteger(value.quantity) && value.quantity > 0
}

function loadCartItems(): CartItem[] {
  try {
    const serialized = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!serialized) return []
    const savedItems: unknown = JSON.parse(serialized)
    if (!Array.isArray(savedItems) || !savedItems.every(isStoredCartItem)) throw new Error('Formato inválido')
    return savedItems
  } catch (error: unknown) {
    console.error('No se pudo recuperar el carrito guardado.', error)
    return []
  }
}

export function useCatalog() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<ProductFilters>({})
  const [refreshKey, setRefreshKey] = useState(0)
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>(loadCartItems)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const productsRequest = useProducts(page, PRODUCTS_PAGE_SIZE, filters, refreshKey)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
    } catch (error: unknown) {
      console.error('No se pudo guardar el carrito en este navegador.', error)
    }
  }, [cartItems])

  const products = useMemo(() => {
    const pageProducts = [...(productsRequest.data?.products ?? [])]
    if (sortOrder === 'price-low') return pageProducts.sort((a, b) => a.price - b.price)
    if (sortOrder === 'price-high') return pageProducts.sort((a, b) => b.price - a.price)
    return pageProducts
  }, [productsRequest.data?.products, sortOrder])

  function applyFilters(nextFilters: ProductFilters) {
    setFilters(nextFilters)
    setPage(1)
  }
  function clearFilters() {
    setFilters({})
    setPage(1)
  }
  function addToCart(product: Product) {
    setCartItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (existing) return current.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.quantity) } : item)
      return [...current, { product, quantity: 1 }]
    })
    setSelectedProductId(null)
  }
  function updateCartQuantity(productId: string, quantity: number) {
    setCartItems((current) => current.map((item) => item.product.id === productId ? { ...item, quantity: Math.min(quantity, item.product.quantity) } : item))
  }
  function removeFromCart(productId: string) {
    setCartItems((current) => current.filter((item) => item.product.id !== productId))
  }
  const clearCart = useCallback(() => setCartItems([]), [])
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const hasFilters = Boolean(filters.name || filters.minPrice !== undefined || filters.maxPrice !== undefined)

  return {
    page, setPage, filters, sortOrder, setSortOrder, selectedProductId, setSelectedProductId,
    cartItems, isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen,
    productsRequest, products, applyFilters, clearFilters, addToCart,
    updateCartQuantity, removeFromCart, clearCart, cartItemCount, hasFilters,
    retry: () => setRefreshKey((current) => current + 1),
  }
}
