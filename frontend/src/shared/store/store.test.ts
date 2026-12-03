import { addProduct, clearCart } from './cartSlice'
import {
  clearCheckoutRecovery,
  saveCheckoutRecovery,
} from './checkoutRecoverySlice'
import {
  clearCheckoutDraft,
  saveCheckoutDraft,
  type CheckoutDraft,
} from './checkoutDraftSlice'
import { store } from './store'
import { jest } from '@jest/globals'
import type { Product } from '../../features/products/types/product.types'

const product: Product = {
  id: 'persisted-product',
  name: 'Persisted product',
  description: 'A product stored in the cart',
  quantity: 3,
  price: 15,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const checkoutDraft: CheckoutDraft = {
  delivery: {
    country: 'CO',
    recipientName: 'Ada Buyer',
    customerEmail: 'ada@example.test',
    phone: '573001112233',
    legalId: '123456789',
    legalIdType: 'CC',
    addressLine: 'Calle 1',
    city: 'Bogota',
    department: 'Cundinamarca',
    postalCode: '110111',
    deliveryInstructions: '',
  },
  installments: '1',
  acceptedTerms: true,
  acceptedPersonalData: true,
}

describe('browser persistence', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  beforeEach(() => {
    store.dispatch(clearCart())
    store.dispatch(clearCheckoutRecovery())
    store.dispatch(clearCheckoutDraft())
    window.localStorage.clear()
  })

  it('persists cart, safe checkout draft, and recovery, then removes completed state', () => {
    store.dispatch(addProduct(product))
    store.dispatch(saveCheckoutDraft(checkoutDraft))
    store.dispatch(
      saveCheckoutRecovery({
        transactionId: 'transaction-1',
        idempotencyKey: 'key-1',
      }),
    )

    expect(JSON.parse(window.localStorage.getItem('nube-market-cart') ?? 'null'))
      .toEqual([{ product, quantity: 1 }])
    expect(
      JSON.parse(
        window.localStorage.getItem('nube-market-checkout-recovery') ?? 'null',
      ),
    ).toEqual({ transactionId: 'transaction-1', idempotencyKey: 'key-1' })
    const persistedDraft = JSON.parse(
      window.localStorage.getItem('nube-market-checkout-draft') ?? 'null',
    )
    expect(persistedDraft).toEqual(checkoutDraft)
    expect(persistedDraft).not.toHaveProperty('cardHolder')
    expect(persistedDraft).not.toHaveProperty('cardNumber')
    expect(persistedDraft).not.toHaveProperty('cvc')
    expect(persistedDraft).not.toHaveProperty('expirationMonth')

    store.dispatch(clearCheckoutRecovery())
    store.dispatch(clearCheckoutDraft())
    expect(
      window.localStorage.getItem('nube-market-checkout-recovery'),
    ).toBeNull()
    expect(window.localStorage.getItem('nube-market-checkout-draft')).toBeNull()
  })

  it('rehydrates valid saved cart, checkout draft, and recovery on a fresh store', async () => {
    window.localStorage.setItem(
      'nube-market-cart',
      JSON.stringify([{ product, quantity: 2 }]),
    )
    window.localStorage.setItem(
      'nube-market-checkout-recovery',
      JSON.stringify({ transactionId: 'transaction-2', idempotencyKey: 'key-2' }),
    )
    window.localStorage.setItem(
      'nube-market-checkout-draft',
      JSON.stringify(checkoutDraft),
    )
    jest.resetModules()

    const restored = await import('./store')

    expect(restored.store.getState().cart).toEqual([{ product, quantity: 2 }])
    expect(restored.store.getState().checkoutRecovery).toEqual({
      transactionId: 'transaction-2',
      idempotencyKey: 'key-2',
    })
    expect(restored.store.getState().checkoutDraft).toEqual(checkoutDraft)
  })

  it('discards malformed persisted JSON and reports storage recovery errors', async () => {
    const report = jest.spyOn(console, 'error').mockImplementation(() => {})
    window.localStorage.setItem('nube-market-cart', '{')
    window.localStorage.setItem(
      'nube-market-checkout-recovery',
      JSON.stringify({ transactionId: 12, idempotencyKey: 'key' }),
    )
    window.localStorage.setItem('nube-market-checkout-draft', '{')
    jest.resetModules()

    const restored = await import('./store')

    expect(restored.store.getState().cart).toEqual([])
    expect(restored.store.getState().checkoutRecovery).toBeNull()
    expect(restored.store.getState().checkoutDraft).toBeNull()
    expect(report).toHaveBeenCalledWith(
      'No se pudo recuperar el carrito guardado.',
      expect.any(Error),
    )
    expect(report).toHaveBeenCalledWith(
      'No se pudo recuperar el checkout guardado.',
      expect.any(Error),
    )
    expect(report).toHaveBeenCalledWith(
      'No se pudo recuperar el borrador del checkout.',
      expect.any(Error),
    )
  })
})
