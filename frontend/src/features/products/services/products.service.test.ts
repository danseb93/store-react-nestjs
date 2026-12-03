import { jest } from '@jest/globals'
import type { Product, ProductPage } from '../types/product.types'

const apiGet = jest.fn<(...args: unknown[]) => Promise<unknown>>()
await jest.unstable_mockModule('../../../shared/api/api-client', () => ({ apiGet }))
const { getProducts, getProduct } = await import('./products.service')

const product: Product = {
  id: 'mug',
  name: 'Ceramic mug',
  description: 'Handmade',
  quantity: 3,
  price: 25000,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}
const resultPage: ProductPage = {
  products: [product],
  page: 1,
  limit: 12,
  total: 1,
  totalPages: 1,
}

describe('product API service', () => {
  beforeEach(() => jest.clearAllMocks())

  it('fetches a product page with filters and returns pagination metadata', async () => {
    apiGet.mockResolvedValue({
      success: true,
      data: [product],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    })
    const signal = new AbortController().signal

    await expect(
      getProducts(1, 12, { name: 'mug', minPrice: 10 }, signal),
    ).resolves.toEqual(resultPage)
    expect(apiGet).toHaveBeenCalledWith(
      '/products',
      { page: 1, limit: 12, name: 'mug', minPrice: 10 },
      signal,
    )
  })

  it('rejects malformed catalog responses and retrieves encoded product IDs', async () => {
    apiGet.mockResolvedValueOnce({ success: false, data: [] })
    await expect(getProducts(1, 12, {}, new AbortController().signal)).rejects.toThrow(
      'La respuesta del catálogo no tiene el formato esperado.',
    )

    apiGet.mockResolvedValueOnce({ success: true, data: product })
    await expect(getProduct('mug/one', new AbortController().signal)).resolves.toEqual(product)
    expect(apiGet).toHaveBeenLastCalledWith(
      '/products/mug%2Fone',
      {},
      expect.any(AbortSignal),
    )

    apiGet.mockResolvedValueOnce({ success: true, data: null })
    await expect(getProduct('missing', new AbortController().signal)).rejects.toThrow(
      'No fue posible cargar el producto.',
    )
  })
})
