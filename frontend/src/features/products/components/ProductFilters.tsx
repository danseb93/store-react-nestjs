import { Icon } from '../../../shared/components/Icon'
import type { ProductFiltersProps } from '../interfaces/product-ui.interface'
import { useProductFilters } from '../hooks/useProductFilters'
import { formatPriceInput } from '../utils/formatPrice'

export function ProductFilters({
  onApply,
  onClear,
  hasFilters,
}: ProductFiltersProps) {
  const filters = useProductFilters(onApply, onClear)

  return (
    <form
      className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
      onSubmit={filters.handleSubmit}
    >
      {hasFilters && (
        <div className="mb-5 flex justify-end">
          <button
            className="text-sm font-semibold text-brand transition hover:text-brand-strong"
            onClick={filters.handleClear}
            type="button"
          >
            Limpiar
          </button>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[minmax(220px,1.8fr)_minmax(130px,1fr)_minmax(130px,1fr)_auto]">
        <label className="relative block">
          <span className="sr-only">Buscar productos</span>
          <Icon
            className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-subtle"
            name="search"
          />
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas pl-11 pr-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            onChange={(event) => filters.setName(event.target.value)}
            placeholder="¿Qué estás buscando?"
            type="search"
            value={filters.name}
          />
        </label>
        <label className="block">
          <span className="sr-only">Precio mínimo</span>
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas px-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            inputMode="numeric"
            onChange={(event) => filters.setMinPrice(formatPriceInput(event.target.value))}
            placeholder="Desde $"
            type="text"
            value={filters.minPrice}
          />
        </label>
        <label className="block">
          <span className="sr-only">Precio máximo</span>
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas px-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            inputMode="numeric"
            onChange={(event) => filters.setMaxPrice(formatPriceInput(event.target.value))}
            placeholder="Hasta $"
            type="text"
            value={filters.maxPrice}
          />
        </label>
        <button
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-sm font-bold text-surface shadow-sm shadow-brand/20 transition hover:bg-brand-strong"
          type="submit"
        >
          <Icon className="size-4" name="search" />
          Buscar
        </button>
      </div>
      {filters.validationMessage && (
        <p className="mt-3 text-sm font-medium text-danger" role="alert">
          {filters.validationMessage}
        </p>
      )}
    </form>
  )
}
