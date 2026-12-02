import { useCallback, useMemo, useState } from 'react'
import { Icon } from '../../../shared/components/Icon'
import { CartDialog } from '../../checkout/components/CartDialog'
import { CheckoutDialog } from '../../checkout/components/CheckoutDialog'
import type { CartItem } from '../../checkout/types/checkout.types'
import { PRODUCTS_PAGE_SIZE } from '../config/products.config'
import { ProductDetailsDialog } from '../components/ProductDetailsDialog'
import { ProductFilters } from '../components/ProductFilters'
import { ProductGrid, ProductGridState } from '../components/ProductGrid'
import { ProductPagination } from '../components/ProductPagination'
import { useProducts } from '../hooks/useProducts'
import type { Product, ProductFilters as ProductFilterValues } from '../types/product.types'

type SortOrder = 'newest' | 'price-low' | 'price-high'

export function ProductCatalogScreen() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<ProductFilterValues>({})
  const [refreshKey, setRefreshKey] = useState(0)
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const { data, error, isLoading } = useProducts(
    page,
    PRODUCTS_PAGE_SIZE,
    filters,
    refreshKey,
  )

  const products = useMemo(() => {
    const pageProducts = [...(data?.products ?? [])]
    if (sortOrder === 'price-low') return pageProducts.sort((a, b) => a.price - b.price)
    if (sortOrder === 'price-high') return pageProducts.sort((a, b) => b.price - a.price)
    return pageProducts
  }, [data?.products, sortOrder])

  function applyFilters(nextFilters: ProductFilterValues) {
    setFilters(nextFilters)
    setPage(1)
  }

  function clearFilters() {
    setFilters({})
    setPage(1)
  }

  function selectProduct(product: Product) {
    setSelectedProductId(product.id)
  }

  function addToCart(product: Product) {
    setCartItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.quantity),
              }
            : item,
        )
      }

      return [...current, { product, quantity: 1 }]
    })
    setSelectedProductId(null)
    setIsCartOpen(true)
  }

  function updateCartQuantity(productId: string, quantity: number) {
    setCartItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity: Math.min(quantity, item.product.quantity),
            }
          : item,
      ),
    )
  }

  function removeFromCart(productId: string) {
    setCartItems((current) =>
      current.filter((item) => item.product.id !== productId),
    )
  }

  const clearCart = useCallback(() => setCartItems([]), [])
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const hasFilters = Boolean(filters.name || filters.minPrice !== undefined || filters.maxPrice !== undefined)

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-9 grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-brand">
              <Icon className="size-3.5" name="sparkle" />
              Un mundo por descubrir
            </p>
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-ink sm:text-5xl">
              Cosas lindas,
              <br className="hidden sm:block" /> elegidas para ti<span className="text-brand">.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              Explora nuestro catálogo y encuentra ese detalle que estabas buscando.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 lg:flex">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
                <Icon className="size-5" name="box" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{data?.total ?? '—'} productos</p>
                <p className="text-xs text-muted">en nuestra tienda</p>
              </div>
            </div>
            <button
              aria-label={`Abrir carrito, ${cartItemCount} unidades`}
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-bold text-ink transition hover:border-brand/30 hover:text-brand"
              onClick={() => setIsCartOpen(true)}
              type="button"
            >
              <Icon className="size-5" name="bag" />
              Carrito
              <span className="grid min-w-6 place-items-center rounded-full bg-brand-soft px-1.5 py-0.5 text-xs text-brand">
                {cartItemCount}
              </span>
            </button>
          </div>
        </div>

        <ProductFilters
          hasFilters={hasFilters}
          onApply={applyFilters}
          onClear={clearFilters}
        />

        <section aria-labelledby="catalog-title" className="mt-10" id="catalogo">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink" id="catalog-title">
                El catálogo
              </h2>
              <p aria-live="polite" className="mt-1 text-sm text-muted">
                {isLoading
                  ? 'Buscando productos…'
                  : `${data?.total ?? 0} ${data?.total === 1 ? 'producto' : 'productos'} para explorar`}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted">
              <span>Ordenar página:</span>
              <select
                className="rounded-xl border border-line bg-surface px-3 py-2 font-semibold text-ink"
                onChange={(event) => setSortOrder(event.target.value as SortOrder)}
                value={sortOrder}
              >
                <option value="newest">Más recientes</option>
                <option value="price-low">Precio: menor a mayor</option>
                <option value="price-high">Precio: mayor a menor</option>
              </select>
            </label>
          </div>

          <ProductGridState
            error={error}
            hasFilters={hasFilters}
            isLoading={isLoading}
            onClearFilters={clearFilters}
            onRetry={() => setRefreshKey((current) => current + 1)}
            productCount={products.length}
          />
          {!isLoading && !error && products.length > 0 && (
            <ProductGrid
              onSelect={selectProduct}
              products={products}
            />
          )}
          {data && !isLoading && !error && (
            <ProductPagination
              onChange={setPage}
              page={data.page}
              totalPages={data.totalPages}
            />
          )}
        </section>
      </section>

      {selectedProductId && (
        <ProductDetailsDialog
          onAddToCart={addToCart}
          onClose={() => setSelectedProductId(null)}
          productId={selectedProductId}
        />
      )}

      {isCartOpen && (
        <CartDialog
          items={cartItems}
          onCheckout={() => {
            setIsCartOpen(false)
            setIsCheckoutOpen(true)
          }}
          onClose={() => setIsCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQuantity={updateCartQuantity}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutDialog
          items={cartItems}
          onClose={() => setIsCheckoutOpen(false)}
          onPaymentApproved={clearCart}
        />
      )}
    </>
  )
}
