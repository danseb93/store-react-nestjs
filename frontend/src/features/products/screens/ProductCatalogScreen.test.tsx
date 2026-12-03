import { fireEvent, render, screen } from '@testing-library/react'
import { jest } from '@jest/globals'
import type { SortOrder } from '../interfaces/product-ui.interface'
import type { Product, ProductFilters, ProductPage } from '../types/product.types'

const catalog = {
  productsRequest: {
    data: null as ProductPage | null,
    error: null as string | null,
    isLoading: true,
  },
  products: [] as Product[],
  page: 1,
  setPage: jest.fn<(page: number) => void>(),
  filters: {} as ProductFilters,
  sortOrder: 'newest' as SortOrder,
  setSortOrder: jest.fn<(order: SortOrder) => void>(),
  selectedProductId: null as string | null,
  setSelectedProductId: jest.fn<(id: string | null) => void>(),
  cartItems: [] as Array<{ product: Product; quantity: number }>,
  isCartOpen: false,
  setIsCartOpen: jest.fn<(isOpen: boolean) => void>(),
  isCheckoutOpen: false,
  setIsCheckoutOpen: jest.fn<(isOpen: boolean) => void>(),
  applyFilters: jest.fn<(filters: ProductFilters) => void>(),
  clearFilters: jest.fn<() => void>(),
  addToCart: jest.fn<(product: Product) => void>(),
  updateCartQuantity: jest.fn<(productId: string, quantity: number) => void>(),
  removeFromCart: jest.fn<(productId: string) => void>(),
  clearCart: jest.fn<() => void>(),
  cartItemCount: 1,
  hasFilters: false,
  retry: jest.fn<() => void>(),
}
await jest.unstable_mockModule('../hooks/useCatalog', () => ({
  useCatalog: () => catalog,
}))
await jest.unstable_mockModule('../../checkout/components/CartDialog', () => ({
  CartDialog: ({ onCheckout, onClose }: { onCheckout: () => void; onClose: () => void }) => (
    <div role="dialog" aria-label="Mock cart">
      <button onClick={onCheckout}>Mock checkout</button>
      <button onClick={onClose}>Close mock cart</button>
    </div>
  ),
}))
await jest.unstable_mockModule('../../checkout/components/CheckoutDialog', () => ({
  CheckoutDialog: ({ onClose, onPaymentApproved }: { onClose: () => void; onPaymentApproved: () => void }) => (
    <div role="dialog" aria-label="Mock checkout">
      <button onClick={onPaymentApproved}>Payment approved</button>
      <button onClick={onClose}>Close mock checkout</button>
    </div>
  ),
}))
await jest.unstable_mockModule('../components/ProductDetailsDialog', () => ({
  ProductDetailsDialog: ({ productId, onClose }: { productId: string; onClose: () => void }) => (
    <div role="dialog" aria-label="Mock product details">
      {productId}
      <button onClick={onClose}>Close mock details</button>
    </div>
  ),
}))

const { ProductCatalogScreen } = await import('./ProductCatalogScreen')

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
const page: ProductPage = {
  products: [product],
  page: 1,
  limit: 12,
  total: 1,
  totalPages: 2,
}

function setCatalog(overrides: Partial<typeof catalog> = {}) {
  Object.assign(catalog, {
    productsRequest: { data: null, error: null, isLoading: true },
    products: [],
    page: 1,
    setPage: jest.fn(),
    filters: {},
    sortOrder: 'newest',
    setSortOrder: jest.fn(),
    selectedProductId: null,
    setSelectedProductId: jest.fn(),
    cartItems: [{ product, quantity: 1 }],
    isCartOpen: false,
    setIsCartOpen: jest.fn(),
    isCheckoutOpen: false,
    setIsCheckoutOpen: jest.fn(),
    applyFilters: jest.fn(),
    clearFilters: jest.fn(),
    addToCart: jest.fn(),
    updateCartQuantity: jest.fn(),
    removeFromCart: jest.fn(),
    clearCart: jest.fn(),
    cartItemCount: 1,
    hasFilters: false,
    retry: jest.fn(),
    ...overrides,
  })
}

describe('product catalog screen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    setCatalog()
  })

  it('renders loading, filtered error, and empty catalog states', () => {
    const { rerender } = render(<ProductCatalogScreen />)
    expect(screen.getByLabelText('Cargando productos')).toBeInTheDocument()
    expect(screen.getByText('Buscando productos…')).toBeInTheDocument()

    setCatalog({
      productsRequest: { data: null, error: 'API offline', isLoading: false },
      hasFilters: true,
    })
    rerender(<ProductCatalogScreen />)
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(catalog.retry).toHaveBeenCalled()
    expect(screen.getByText('API offline')).toBeInTheDocument()

    setCatalog({
      productsRequest: { data: { ...page, products: [], total: 0 }, error: null, isLoading: false },
      products: [],
      hasFilters: false,
    })
    rerender(<ProductCatalogScreen />)
    expect(screen.getByText('Aún no hay productos')).toBeInTheDocument()
    expect(screen.getByText('0 productos para explorar')).toBeInTheDocument()
  })

  it('renders products and routes filtering, sorting, cart, and checkout interactions', () => {
    const { rerender } = render(
      <ProductCatalogScreen />,
    )
    setCatalog({
      productsRequest: { data: page, error: null, isLoading: false },
      products: [product],
    })
    rerender(<ProductCatalogScreen />)
    expect(screen.getByText('1 producto para explorar')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox', { name: /Ordenar página/ }), {
      target: { value: 'price-high' },
    })
    expect(catalog.setSortOrder).toHaveBeenCalledWith('price-high')
    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles de Ceramic mug' }))
    expect(catalog.setSelectedProductId).toHaveBeenCalledWith('mug')
    fireEvent.click(screen.getByRole('button', { name: 'Agregar Ceramic mug al carrito' }))
    expect(catalog.addToCart).toHaveBeenCalledWith(product)

    fireEvent.click(screen.getByRole('button', { name: 'Abrir carrito, 1 producto' }))
    expect(catalog.setIsCartOpen).toHaveBeenCalledWith(true)
    setCatalog({ productsRequest: { data: page, error: null, isLoading: false }, products: [product], isCartOpen: true })
    rerender(<ProductCatalogScreen />)
    fireEvent.click(screen.getByRole('button', { name: 'Mock checkout' }))
    expect(catalog.setIsCartOpen).toHaveBeenCalledWith(false)
    expect(catalog.setIsCheckoutOpen).toHaveBeenCalledWith(true)

    setCatalog({
      productsRequest: { data: page, error: null, isLoading: false },
      products: [product],
      isCheckoutOpen: true,
    })
    rerender(<ProductCatalogScreen />)
    fireEvent.click(screen.getByRole('button', { name: 'Close mock checkout' }))
    expect(catalog.setIsCheckoutOpen).toHaveBeenCalledWith(false)
    expect(catalog.retry).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Payment approved' }))
    expect(catalog.clearCart).toHaveBeenCalled()

    setCatalog({
      productsRequest: { data: page, error: null, isLoading: false },
      products: [product],
      selectedProductId: 'mug',
    })
    rerender(<ProductCatalogScreen />)
    fireEvent.click(screen.getByRole('button', { name: 'Close mock details' }))
    expect(catalog.setSelectedProductId).toHaveBeenCalledWith(null)
    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(catalog.setPage).toHaveBeenCalledWith(2)
  })
})
