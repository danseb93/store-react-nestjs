import { useCallback, useMemo, useState } from 'react'
import {
  addProduct,
  clearCart as clearCartAction,
  removeProduct,
  updateQuantity,
} from '../../../shared/store/cartSlice'
import { useAppDispatch, useAppSelector } from '../../../shared/store/hooks'
import type { SortOrder } from '../interfaces/product-ui.interface'
import type { Product, ProductFilters } from '../types/product.types'
import { useProducts } from './useProducts'
import { PRODUCTS_PAGE_SIZE } from '../config/products.config'

export function useCatalog() {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector((state) => state.cart)
  const recovery = useAppSelector((state) => state.checkoutRecovery)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<ProductFilters>({})
  const [refreshKey, setRefreshKey] = useState(0)
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(Boolean(recovery))
  const productsRequest = useProducts(page, PRODUCTS_PAGE_SIZE, filters, refreshKey)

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
    dispatch(addProduct(product))
    setSelectedProductId(null)
  }
  function updateCartQuantity(productId: string, quantity: number) {
    dispatch(updateQuantity({ productId, quantity }))
  }
  function removeFromCart(productId: string) {
    dispatch(removeProduct(productId))
  }
  const clearCart = useCallback(() => dispatch(clearCartAction()), [dispatch])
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
