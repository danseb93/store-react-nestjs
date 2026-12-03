import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { jest } from '@jest/globals'
import type { Product } from '../types/product.types'

const getProduct = jest.fn<(...args: unknown[]) => Promise<Product>>()
await jest.unstable_mockModule('../services/products.service', () => ({
  getProduct,
}))

const { ProductCard } = await import('./ProductCard')
const { ProductGrid, ProductGridState } = await import('./ProductGrid')
const { ProductFilters } = await import('./ProductFilters')
const { ProductPagination } = await import('./ProductPagination')
const { ProductDetailsContent } = await import('./ProductDetailsContent')
const { ProductDetailsDialog } = await import('./ProductDetailsDialog')

const product: Product = {
  id: 'mug',
  name: 'Ceramic mug',
  description: 'A handmade mug\nAvailable in blue.',
  quantity: 3,
  price: 25000,
  images: ['https://example.test/mug-1.jpg', 'https://example.test/mug-2.jpg'],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('product catalog components', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getProduct.mockResolvedValue(product)
  })

  it('renders product cards and routes detail and add actions', () => {
    const onSelect = jest.fn()
    const onAddToCart = jest.fn()
    render(
      <>
        <ProductCard product={product} index={0} onSelect={onSelect} onAddToCart={onAddToCart} />
        <ProductCard
          product={{ ...product, id: 'empty', name: 'Empty stock', quantity: 0, images: [] }}
          index={1}
          onSelect={onSelect}
          onAddToCart={onAddToCart}
        />
      </>,
    )
    expect(screen.getAllByText('Disponible')).toHaveLength(1)
    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByAltText('Ceramic mug')).toHaveAttribute('src', product.images[0])
    expect(screen.getByRole('button', { name: 'Agregar Empty stock al carrito' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalles de Ceramic mug' }))
    fireEvent.click(screen.getByRole('button', { name: 'Agregar Ceramic mug al carrito' }))
    expect(onSelect).toHaveBeenCalledWith(product)
    expect(onAddToCart).toHaveBeenCalledWith(product)
  })

  it('renders product grids and every loading, empty, filtered, and error state', () => {
    const onSelect = jest.fn()
    const onAddToCart = jest.fn()
    const onClearFilters = jest.fn()
    const onRetry = jest.fn()
    const { rerender } = render(
      <ProductGrid products={[product]} onSelect={onSelect} onAddToCart={onAddToCart} />,
    )
    expect(screen.getByRole('button', { name: 'Ver detalles de Ceramic mug' })).toBeInTheDocument()

    rerender(
      <ProductGridState
        error={null}
        isLoading
        hasFilters={false}
        productCount={0}
        onClearFilters={onClearFilters}
        onRetry={onRetry}
      />,
    )
    expect(screen.getByLabelText('Cargando productos').children).toHaveLength(6)

    rerender(
      <ProductGridState
        error="API unavailable"
        isLoading={false}
        hasFilters={false}
        productCount={0}
        onClearFilters={onClearFilters}
        onRetry={onRetry}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByText('API unavailable')).toBeInTheDocument()

    rerender(
      <ProductGridState
        error={null}
        isLoading={false}
        hasFilters
        productCount={0}
        onClearFilters={onClearFilters}
        onRetry={onRetry}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(onClearFilters).toHaveBeenCalledTimes(1)
    expect(screen.getByText('No encontramos coincidencias')).toBeInTheDocument()

    rerender(
      <ProductGridState
        error={null}
        isLoading={false}
        hasFilters={false}
        productCount={0}
        onClearFilters={onClearFilters}
        onRetry={onRetry}
      />,
    )
    expect(screen.getByText('Aún no hay productos')).toBeInTheDocument()
  })

  it('applies valid filters, reports invalid ranges, and clears inputs', () => {
    const onApply = jest.fn()
    const onClear = jest.fn()
    const { rerender } = render(
      <ProductFilters hasFilters={false} onApply={onApply} onClear={onClear} />,
    )
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar productos' }), {
      target: { value: '  mug ' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Precio mínimo' }), {
      target: { value: '30' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Precio máximo' }), {
      target: { value: '10' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('no puede superar')
    expect(onApply).not.toHaveBeenCalled()

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Precio máximo' }), {
      target: { value: '50' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(onApply).toHaveBeenCalledWith({ name: 'mug', minPrice: 30, maxPrice: 50 })

    rerender(<ProductFilters hasFilters onApply={onApply} onClear={onClear} />)
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('searchbox', { name: 'Buscar productos' })).toHaveValue('')
  })

  it('disables pagination at its edges and changes pages', () => {
    const onChange = jest.fn()
    const { rerender } = render(
      <ProductPagination page={1} totalPages={1} onChange={onChange} />,
    )
    expect(screen.queryByRole('navigation', { name: 'Paginación de productos' })).toBeNull()

    rerender(<ProductPagination page={1} totalPages={3} onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(onChange).toHaveBeenCalledWith(2)
    rerender(<ProductPagination page={3} totalPages={3} onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }))
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('supports product image gallery, zoom, and unavailable stock', () => {
    const onAddToCart = jest.fn()
    const { rerender } = render(
      <ProductDetailsContent product={product} onAddToCart={onAddToCart} />,
    )
    expect(screen.getByAltText('Ceramic mug - imagen 1 de 2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ver imagen anterior' }))
    expect(screen.getByRole('status', { name: 'Imagen 2 de 2' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagen 1' }))
    fireEvent.click(screen.getByAltText('Ceramic mug - imagen 1 de 2'))
    expect(screen.getByRole('dialog', { name: 'Imagen ampliada del producto' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagen ampliada 2' }))
    expect(screen.getByAltText('Ceramic mug - imagen ampliada')).toHaveAttribute('src', product.images[1])
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar imagen ampliada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Agregar Ceramic mug al carrito' }))
    expect(onAddToCart).toHaveBeenCalledWith(product)

    rerender(
      <ProductDetailsContent
        product={{ ...product, quantity: 0, images: [] }}
        onAddToCart={onAddToCart}
      />,
    )
    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar Ceramic mug al carrito' })).toBeDisabled()
  })

  it('loads details, closes on Escape or backdrop, and reports request errors', async () => {
    const onClose = jest.fn()
    const onAddToCart = jest.fn()
    const { rerender } = render(
      <ProductDetailsDialog productId="mug" onClose={onClose} onAddToCart={onAddToCart} />,
    )
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Ceramic mug' })).toBeInTheDocument(),
    )
    expect(getProduct).toHaveBeenCalledWith('mug', expect.any(AbortSignal))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('dialog', { name: 'Ceramic mug' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    getProduct.mockRejectedValueOnce(new Error('No se encontró'))
    rerender(
      <ProductDetailsDialog productId="missing" onClose={onClose} onAddToCart={onAddToCart} />,
    )
    await waitFor(() => expect(screen.getByText('No se encontró')).toBeInTheDocument())
    expect(screen.getByText('No pudimos cargar este producto.')).toBeInTheDocument()
  })
})
