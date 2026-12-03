import cartReducer, {
  addProduct,
  clearCart,
  removeProduct,
  updateQuantity,
} from './cartSlice'
import type { Product } from '../../features/products/types/product.types'

const product: Product = {
  id: 'product-1',
  name: 'Test product',
  description: 'A test product',
  quantity: 2,
  price: 25,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('cart persistence behavior', () => {
  it('adds products, caps quantities to available stock, and clears the cart', () => {
    let state = cartReducer([], addProduct(product))
    state = cartReducer(state, addProduct(product))
    state = cartReducer(state, addProduct(product))

    expect(state).toEqual([{ product, quantity: 2 }])

    state = cartReducer(state, updateQuantity({ productId: product.id, quantity: 9 }))
    expect(state[0]?.quantity).toBe(2)

    expect(cartReducer(state, clearCart())).toEqual([])
  })

  it('does not add products without stock and caps an existing item after stock changes', () => {
    expect(
      cartReducer([], addProduct({ ...product, quantity: 0 })),
    ).toEqual([])

    const state = cartReducer(
      [{ product: { ...product, quantity: 1 }, quantity: 2 }],
      updateQuantity({ productId: product.id, quantity: 5 }),
    )
    expect(state[0]?.quantity).toBe(1)
    expect(cartReducer(state, removeProduct(product.id))).toEqual([])
    expect(
      cartReducer(state, updateQuantity({ productId: 'missing', quantity: 1 })),
    ).toEqual(state)
  })
})
