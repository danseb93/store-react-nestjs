import { Icon } from '../../../shared/components/Icon'
import { CartDialog } from '../../checkout/components/CartDialog'
import { CheckoutDialog } from '../../checkout/components/CheckoutDialog'
import { ProductDetailsDialog } from '../components/ProductDetailsDialog'
import { ProductFilters } from '../components/ProductFilters'
import { ProductGrid, ProductGridState } from '../components/ProductGrid'
import { ProductPagination } from '../components/ProductPagination'
import { useCatalog } from '../hooks/useCatalog'
import type { SortOrder } from '../interfaces/product-ui.interface'

export function ProductCatalogScreen() {
  const catalog = useCatalog()
  const { data, error, isLoading } = catalog.productsRequest

  function closeCheckout() {
    catalog.setIsCheckoutOpen(false)
    catalog.retry()
  }

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14">
        <div className="mb-9 grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hero-headline-enter"><h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-ink sm:text-5xl">Cosas lindas,<br className="hidden sm:block" /> elegidas para ti<span className="text-brand">.</span></h1></div>
          <div className="hero-description-enter lg:justify-self-end"><p className="max-w-sm text-base leading-7 text-muted sm:text-lg">Explora nuestro catálogo y encuentra ese detalle que estabas buscando.</p></div>
        </div>
        <ProductFilters hasFilters={catalog.hasFilters} onApply={catalog.applyFilters} onClear={catalog.clearFilters} />
        <section aria-labelledby="catalog-title" className="mt-10" id="catalogo">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="text-xl font-extrabold tracking-tight text-ink" id="catalog-title">El catálogo</h2><p aria-live="polite" className="mt-1 text-sm text-muted">{isLoading ? 'Buscando productos…' : `${data?.total ?? 0} ${data?.total === 1 ? 'producto' : 'productos'} para explorar`}</p></div>
            <label className="flex items-center gap-2 text-sm text-muted"><span>Ordenar página:</span><select className="rounded-xl border border-line bg-surface px-3 py-2 font-semibold text-ink" onChange={(event) => catalog.setSortOrder(event.target.value as SortOrder)} value={catalog.sortOrder}><option value="newest">Más recientes</option><option value="price-low">Precio: menor a mayor</option><option value="price-high">Precio: mayor a menor</option></select></label>
          </div>
          <ProductGridState error={error} hasFilters={catalog.hasFilters} isLoading={isLoading} onClearFilters={catalog.clearFilters} onRetry={catalog.retry} productCount={catalog.products.length} />
          {!isLoading && !error && catalog.products.length > 0 && <ProductGrid onAddToCart={catalog.addToCart} onSelect={(product) => catalog.setSelectedProductId(product.id)} products={catalog.products} />}
          {data && !isLoading && !error && <ProductPagination onChange={catalog.setPage} page={data.page} totalPages={data.totalPages} />}
        </section>
      </section>
      {catalog.selectedProductId && <ProductDetailsDialog onAddToCart={catalog.addToCart} onClose={() => catalog.setSelectedProductId(null)} productId={catalog.selectedProductId} />}
      {catalog.isCartOpen && <CartDialog items={catalog.cartItems} onCheckout={() => { catalog.setIsCartOpen(false); catalog.setIsCheckoutOpen(true) }} onClose={() => catalog.setIsCartOpen(false)} onRemove={catalog.removeFromCart} onUpdateQuantity={catalog.updateCartQuantity} />}
      {catalog.isCheckoutOpen && <CheckoutDialog items={catalog.cartItems} onClose={closeCheckout} onPaymentApproved={catalog.clearCart} />}
      <button aria-label={`Abrir carrito, ${catalog.cartItemCount} ${catalog.cartItemCount === 1 ? 'producto' : 'productos'}`} className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-strong" onClick={() => catalog.setIsCartOpen(true)} type="button"><Icon className="size-5" name="bag" />Carrito<span className="grid min-w-6 place-items-center rounded-full bg-white/20 px-1.5 py-0.5 text-xs">{catalog.cartItemCount}</span></button>
    </>
  )
}
