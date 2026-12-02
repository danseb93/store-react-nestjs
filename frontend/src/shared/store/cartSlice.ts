import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CartItem } from '../../features/checkout/types/checkout.types'
import type { Product } from '../../features/products/types/product.types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStoredProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false
  return typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 0 &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
}

function isStoredCartItem(value: unknown): value is CartItem {
  return isRecord(value) &&
    isStoredProduct(value.product) &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
}

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const serialized = window.localStorage.getItem('nube-market-cart')
    if (!serialized) return []
    const savedItems: unknown = JSON.parse(serialized)
    if (!Array.isArray(savedItems) || !savedItems.every(isStoredCartItem)) {
      throw new Error('Formato inválido')
    }
    return savedItems
  } catch (error: unknown) {
    console.error('No se pudo recuperar el carrito guardado.', error)
    return []
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCart,
  reducers: {
    addProduct(state, action: PayloadAction<Product>) {
      const product = action.payload
      const existing = state.find((item) => item.product.id === product.id)
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, product.quantity)
      } else if (product.quantity > 0) {
        state.push({ product, quantity: 1 })
      }
    },
    updateQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      const item = state.find(
        ({ product }) => product.id === action.payload.productId,
      )
      if (item) {
        item.quantity = Math.min(action.payload.quantity, item.product.quantity)
      }
    },
    removeProduct(state, action: PayloadAction<string>) {
      return state.filter(({ product }) => product.id !== action.payload)
    },
    clearCart() {
      return []
    },
  },
})

export const { addProduct, updateQuantity, removeProduct, clearCart } =
  cartSlice.actions
export default cartSlice.reducer
