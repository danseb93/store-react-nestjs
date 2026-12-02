import { Icon } from '../../../shared/components/Icon'
import type { Product } from '../types/product.types'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: Product[]
  onSelect: (product: Product) => void
  onAddToCart: (product: Product) => void
}

interface ProductGridStateProps {
  error: string | null
  isLoading: boolean
  hasFilters: boolean
  productCount: number
  onClearFilters: () => void
  onRetry: () => void
}

export function ProductGrid({
  products,
  onSelect,
  onAddToCart,
}: ProductGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard
          index={index}
          key={product.id}
          onAddToCart={onAddToCart}
          onSelect={onSelect}
          product={product}
        />
      ))}
    </div>
  )
}

export function ProductGridState({
  error,
  isLoading,
  hasFilters,
  productCount,
  onClearFilters,
  onRetry,
}: ProductGridStateProps) {
  if (isLoading) {
    return (
      <div aria-label="Cargando productos" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="animate-pulse rounded-3xl border border-line bg-surface p-3" key={index}>
            <div className="h-48 rounded-[22px] bg-surface-muted" />
            <div className="space-y-3 p-3 pt-5">
              <div className="h-4 w-2/3 rounded-full bg-surface-muted" />
              <div className="h-3 w-full rounded-full bg-surface-muted" />
              <div className="h-3 w-1/2 rounded-full bg-surface-muted" />
              <div className="mt-5 h-8 w-1/3 rounded-full bg-surface-muted" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-danger/15 bg-danger-soft px-6 py-14 text-center">
        <p className="text-lg font-bold text-ink">No pudimos cargar los productos</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{error}</p>
        <p className="mt-4 text-xs text-muted">
          Verifica que la API esté disponible e inténtalo de nuevo.
        </p>
        <button
          className="mt-5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-surface transition hover:bg-brand-strong"
          onClick={onRetry}
          type="button"
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (!isLoading && !error && productCount === 0) {
    return (
      <div className="rounded-3xl border border-line bg-surface px-6 py-16 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Icon className="size-7" name="box" />
        </span>
        <p className="mt-5 text-lg font-bold text-ink">
          {hasFilters ? 'No encontramos coincidencias' : 'Aún no hay productos'}
        </p>
        <p className="mt-2 text-sm text-muted">
          {hasFilters
            ? 'Prueba con otros términos o cambia el rango de precio.'
            : 'Vuelve pronto para descubrir novedades.'}
        </p>
        {hasFilters && (
          <button
            className="mt-5 text-sm font-bold text-brand hover:text-brand-strong"
            onClick={onClearFilters}
            type="button"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    )
  }

  return null
}
