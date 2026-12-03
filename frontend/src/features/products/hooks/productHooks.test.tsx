import { act, renderHook, waitFor } from '@testing-library/react'
import { jest } from '@jest/globals'
import { Provider } from 'react-redux'
import { store } from '../../../shared/store/store'
import { clearCart } from '../../../shared/store/cartSlice'
import type { FormEvent } from 'react'
import type { Product, ProductPage } from '../types/product.types'

const getProducts = jest.fn<(...args: unknown[]) => Promise<ProductPage>>()
const getProduct = jest.fn<(...args: unknown[]) => Promise<Product>>()
await jest.unstable_mockModule('../services/products.service', () => ({
  getProducts,
  getProduct,
}))

const { useProducts } = await import('./useProducts')
const { useProduct } = await import('./useProduct')
const { useProductCard } = await import('./useProductCard')
const { useProductDetails } = await import('./useProductDetails')
const { useProductFilters } = await import('./useProductFilters')
const { useCatalog } = await import('./useCatalog')

const product = (id: string, price: number, quantity = 5): Product => ({
  id,
  name: `Product ${id}`,
  description: 'Test description',
  quantity,
  price,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

const products = [product('one', 20), product('two', 10)]
const page: ProductPage = {
  products,
  page: 1,
  limit: 12,
  total: 2,
  totalPages: 2,
}

function submitEvent() {
  return { preventDefault: jest.fn() } as unknown as FormEvent<HTMLFormElement>
}

describe('product hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getProducts.mockResolvedValue(page)
    getProduct.mockResolvedValue(products[0]!)
    store.dispatch(clearCart())
  })

  it('loads product pages, refreshes on parameter changes, and exposes failures', async () => {
    const { result, rerender } = renderHook(
      ({ pageNumber, refreshKey }) =>
        useProducts(pageNumber, 12, { name: ' lamp ' }, refreshKey),
      { initialProps: { pageNumber: 1, refreshKey: 0 } },
    )

    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.data).toEqual(page))
    expect(getProducts).toHaveBeenLastCalledWith(
      1,
      12,
      { name: ' lamp ', minPrice: undefined, maxPrice: undefined },
      expect.any(AbortSignal),
    )

    rerender({ pageNumber: 2, refreshKey: 0 })
    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.data).toEqual(page))

    getProducts.mockRejectedValueOnce('unexpected failure')
    rerender({ pageNumber: 2, refreshKey: 1 })
    await waitFor(() => expect(result.current.error).toBe('Error al cargar productos.'))
    expect(result.current.data).toBeNull()
  })

  it('loads and changes product details while ignoring stale identifiers', async () => {
    const { result, rerender } = renderHook(({ id }) => useProduct(id), {
      initialProps: { id: null as string | null },
    })
    expect(result.current.isLoading).toBe(false)
    expect(getProduct).not.toHaveBeenCalled()

    rerender({ id: 'one' })
    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.product).toEqual(products[0]))

    getProduct.mockRejectedValueOnce(new Error('Producto no disponible'))
    rerender({ id: 'missing' })
    await waitFor(() => expect(result.current.error).toBe('Producto no disponible'))
    expect(result.current.product).toBeNull()
    rerender({ id: null })
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('cycles card images only while hovered and resets on mouse leave', () => {
    jest.useFakeTimers()
    const { result, unmount } = renderHook(() => useProductCard(2))
    act(() => result.current.setIsHovered(true))
    act(() => jest.advanceTimersByTime(3000))
    expect(result.current.currentImageIndex).toBe(1)
    act(() => jest.advanceTimersByTime(3000))
    expect(result.current.currentImageIndex).toBe(0)
    act(() => result.current.handleMouseLeave())
    expect(result.current.isHovered).toBe(false)
    unmount()

    const noImages = renderHook(() => useProductCard(1))
    act(() => noImages.result.current.setIsHovered(true))
    act(() => jest.advanceTimersByTime(6000))
    expect(noImages.result.current.currentImageIndex).toBe(0)
    noImages.unmount()
    jest.useRealTimers()
  })

  it('rotates product detail images, supports manual navigation, and pauses expanded view', () => {
    jest.useFakeTimers()
    const { result, unmount } = renderHook(() => useProductDetails(3))
    act(() => result.current.previousImage())
    expect(result.current.currentImageIndex).toBe(2)
    act(() => result.current.nextImage())
    expect(result.current.currentImageIndex).toBe(0)
    act(() => jest.advanceTimersByTime(3500))
    expect(result.current.currentImageIndex).toBe(1)

    act(() => result.current.setIsImageExpanded(true))
    act(() => jest.advanceTimersByTime(7000))
    expect(result.current.currentImageIndex).toBe(1)
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    const stopPropagation = jest.spyOn(escape, 'stopPropagation')
    act(() => document.dispatchEvent(escape))
    expect(result.current.isImageExpanded).toBe(false)
    expect(stopPropagation).toHaveBeenCalled()
    unmount()
    jest.useRealTimers()
  })

  it('validates, applies, and clears product filters', () => {
    const onApply = jest.fn()
    const onClear = jest.fn()
    const { result } = renderHook(() => useProductFilters(onApply, onClear))

    act(() => {
      result.current.setName('  mug  ')
      result.current.setMinPrice('20')
      result.current.setMaxPrice('10')
    })
    act(() => result.current.handleSubmit(submitEvent()))
    expect(result.current.validationMessage).toBe(
      'El precio mínimo no puede superar al máximo.',
    )
    expect(onApply).not.toHaveBeenCalled()

    act(() => result.current.setMinPrice('invalid'))
    act(() => result.current.handleSubmit(submitEvent()))
    expect(result.current.validationMessage).toBe('Ingresa un precio válido.')

    act(() => {
      result.current.setMinPrice('0')
      result.current.setMaxPrice('')
    })
    act(() => result.current.handleSubmit(submitEvent()))
    expect(onApply).toHaveBeenCalledWith({ name: 'mug', minPrice: 0, maxPrice: undefined })
    act(() => result.current.handleClear())
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(result.current.name).toBe('')
    expect(result.current.validationMessage).toBe('')
  })

  it('sorts catalog results and connects filters, cart actions, and refresh', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => useCatalog(), { wrapper })
    await waitFor(() => expect(result.current.productsRequest.data).toEqual(page))

    act(() => result.current.setSortOrder('price-low'))
    expect(result.current.products.map((item) => item.price)).toEqual([10, 20])
    act(() => result.current.setSortOrder('price-high'))
    expect(result.current.products.map((item) => item.price)).toEqual([20, 10])

    act(() => {
      result.current.applyFilters({ name: 'lamp' })
      result.current.addToCart(products[0]!)
    })
    expect(result.current.hasFilters).toBe(true)
    expect(result.current.cartItemCount).toBe(1)
    expect(result.current.selectedProductId).toBeNull()
    await waitFor(() =>
      expect(getProducts).toHaveBeenLastCalledWith(
        1,
        12,
        { name: 'lamp', minPrice: undefined, maxPrice: undefined },
        expect.any(AbortSignal),
      ),
    )

    act(() => result.current.clearFilters())
    expect(result.current.hasFilters).toBe(false)
    act(() => result.current.retry())
    expect(result.current.page).toBe(1)
    act(() => result.current.clearCart())
    expect(result.current.cartItemCount).toBe(0)
  })
})
