import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './cartSlice'
import checkoutRecoveryReducer, {
  type CheckoutRecovery,
} from './checkoutRecoverySlice'

const CHECKOUT_RECOVERY_STORAGE_KEY = 'nube-market-checkout-recovery'

function loadCheckoutRecovery(): CheckoutRecovery | null {
  if (typeof window === 'undefined') return null
  try {
    const serialized = window.localStorage.getItem(
      CHECKOUT_RECOVERY_STORAGE_KEY,
    )
    if (!serialized) return null
    const value: unknown = JSON.parse(serialized)
    if (
      typeof value !== 'object' ||
      value === null ||
      !('transactionId' in value) ||
      typeof value.transactionId !== 'string' ||
      !('idempotencyKey' in value) ||
      typeof value.idempotencyKey !== 'string'
    ) {
      throw new Error('Formato inválido')
    }
    return {
      transactionId: value.transactionId,
      idempotencyKey: value.idempotencyKey,
    }
  } catch (error: unknown) {
    console.error('No se pudo recuperar el checkout guardado.', error)
    return null
  }
}

const preloadedRecovery = loadCheckoutRecovery()

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    checkoutRecovery: checkoutRecoveryReducer,
  },
  preloadedState: preloadedRecovery
    ? { checkoutRecovery: preloadedRecovery }
    : undefined,
})

store.subscribe(() => {
  if (typeof window === 'undefined') return
  const { cart, checkoutRecovery } = store.getState()
  try {
    window.localStorage.setItem('nube-market-cart', JSON.stringify(cart))
  } catch (error: unknown) {
    console.error('No se pudo guardar el carrito en este navegador.', error)
  }

  try {
    if (checkoutRecovery) {
      window.localStorage.setItem(
        CHECKOUT_RECOVERY_STORAGE_KEY,
        JSON.stringify(checkoutRecovery),
      )
    } else {
      window.localStorage.removeItem(CHECKOUT_RECOVERY_STORAGE_KEY)
    }
  } catch (error: unknown) {
    console.error('No se pudo guardar la recuperación del checkout.', error)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
