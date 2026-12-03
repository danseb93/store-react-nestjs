import { configureStore, type UnknownAction } from '@reduxjs/toolkit'
import cartReducer from './cartSlice'
import checkoutRecoveryReducer, {
  type CheckoutRecovery,
} from './checkoutRecoverySlice'
import checkoutDraftReducer, {
  isCheckoutDraft,
  type CheckoutDraft,
} from './checkoutDraftSlice'

const CHECKOUT_RECOVERY_STORAGE_KEY = 'nube-market-checkout-recovery'
const CHECKOUT_DRAFT_STORAGE_KEY = 'nube-market-checkout-draft'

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

function loadCheckoutDraft() {
  if (typeof window === 'undefined') return null
  try {
    const serialized = window.localStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY)
    if (!serialized) return null
    const value: unknown = JSON.parse(serialized)
    if (!isCheckoutDraft(value)) throw new Error('Formato inválido')
    return value
  } catch (error: unknown) {
    console.error('No se pudo recuperar el borrador del checkout.', error)
    return null
  }
}

const preloadedRecovery = loadCheckoutRecovery()
const preloadedDraft = loadCheckoutDraft()

function recoveryReducer(
  state: CheckoutRecovery | null = preloadedRecovery,
  action: UnknownAction,
) {
  return checkoutRecoveryReducer(state, action)
}

function draftReducer(
  state: CheckoutDraft | null = preloadedDraft,
  action: UnknownAction,
) {
  return checkoutDraftReducer(state, action)
}

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    checkoutRecovery: recoveryReducer,
    checkoutDraft: draftReducer,
  },
})

store.subscribe(() => {
  if (typeof window === 'undefined') return
  const { cart, checkoutRecovery, checkoutDraft } = store.getState()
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

  try {
    if (checkoutDraft) {
      window.localStorage.setItem(
        CHECKOUT_DRAFT_STORAGE_KEY,
        JSON.stringify(checkoutDraft),
      )
    } else {
      window.localStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY)
    }
  } catch (error: unknown) {
    console.error('No se pudo guardar el borrador del checkout.', error)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
