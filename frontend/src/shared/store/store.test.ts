import { addProduct, clearCart } from './cartSlice'
import {
  clearCheckoutRecovery,
  saveCheckoutRecovery,
} from './checkoutRecoverySlice'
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

describe('browser persistence', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  beforeEach(() => {
    store.dispatch(clearCart())
    store.dispatch(clearCheckoutRecovery())
    window.localStorage.clear()
  })

  it('persists cart contents and checkout recovery, then removes completed recovery', () => {
    store.dispatch(addProduct(product))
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

    store.dispatch(clearCheckoutRecovery())
    expect(
      window.localStorage.getItem('nube-market-checkout-recovery'),
    ).toBeNull()
  })

  it('rehydrates valid saved cart and checkout recovery on a fresh store', async () => {
    window.localStorage.setItem(
      'nube-market-cart',
      JSON.stringify([{ product, quantity: 2 }]),
    )
    window.localStorage.setItem(
      'nube-market-checkout-recovery',
      JSON.stringify({ transactionId: 'transaction-2', idempotencyKey: 'key-2' }),
    )
    jest.resetModules()

    const restored = await import('./store')

    expect(restored.store.getState().cart).toEqual([{ product, quantity: 2 }])
    expect(restored.store.getState().checkoutRecovery).toEqual({
      transactionId: 'transaction-2',
      idempotencyKey: 'key-2',
    })
  })

  it('discards malformed persisted JSON and reports storage recovery errors', async () => {
    const report = jest.spyOn(console, 'error').mockImplementation(() => {})
    window.localStorage.setItem('nube-market-cart', '{')
    window.localStorage.setItem(
      'nube-market-checkout-recovery',
      JSON.stringify({ transactionId: 12, idempotencyKey: 'key' }),
    )
    jest.resetModules()

    const restored = await import('./store')

    expect(restored.store.getState().cart).toEqual([])
    expect(restored.store.getState().checkoutRecovery).toBeNull()
    expect(report).toHaveBeenCalledWith(
      'No se pudo recuperar el carrito guardado.',
      expect.any(Error),
    )
    expect(report).toHaveBeenCalledWith(
      'No se pudo recuperar el checkout guardado.',
      expect.any(Error),
    )

  })
})
