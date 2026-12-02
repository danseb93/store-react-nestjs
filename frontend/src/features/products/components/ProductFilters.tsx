import { useState, type FormEvent } from 'react'
import { Icon } from '../../../shared/components/Icon'
import type { ProductFilters as ProductFilterValues } from '../types/product.types'
import { parsePrice } from '../utils/formatPrice'

interface ProductFiltersProps {
  onApply: (filters: ProductFilterValues) => void
  onClear: () => void
  hasFilters: boolean
}

export function ProductFilters({
  onApply,
  onClear,
  hasFilters,
}: ProductFiltersProps) {
  const [name, setName] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [validationMessage, setValidationMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const min = parsePrice(minPrice)
    const max = parsePrice(maxPrice)

    if ((minPrice && min === undefined) || (maxPrice && max === undefined)) {
      setValidationMessage('Ingresa un precio válido.')
      return
    }

    if (min !== undefined && max !== undefined && min > max) {
      setValidationMessage('El precio mínimo no puede superar al máximo.')
      return
    }

    setValidationMessage('')
    onApply({
      name: name.trim() || undefined,
      minPrice: min,
      maxPrice: max,
    })
  }

  function handleClear() {
    setName('')
    setMinPrice('')
    setMaxPrice('')
    setValidationMessage('')
    onClear()
  }

  return (
    <form
      className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
      onSubmit={handleSubmit}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-ink">Encuentra tu próximo favorito</h2>
          <p className="mt-1 text-sm text-muted">Busca por nombre y ajusta tu presupuesto.</p>
        </div>
        {hasFilters && (
          <button
            className="shrink-0 text-sm font-semibold text-brand transition hover:text-brand-strong"
            onClick={handleClear}
            type="button"
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(220px,1.8fr)_minmax(130px,1fr)_minmax(130px,1fr)_auto]">
        <label className="relative block">
          <span className="sr-only">Buscar productos</span>
          <Icon
            className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-subtle"
            name="search"
          />
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas pl-11 pr-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            onChange={(event) => setName(event.target.value)}
            placeholder="¿Qué estás buscando?"
            type="search"
            value={name}
          />
        </label>
        <label className="block">
          <span className="sr-only">Precio mínimo</span>
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas px-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            min="0"
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="Desde $"
            type="number"
            value={minPrice}
          />
        </label>
        <label className="block">
          <span className="sr-only">Precio máximo</span>
          <input
            className="h-12 w-full rounded-2xl border border-line bg-canvas px-4 text-sm text-ink placeholder:text-subtle transition focus:border-brand focus:bg-surface"
            min="0"
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Hasta $"
            type="number"
            value={maxPrice}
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
      {validationMessage && (
        <p className="mt-3 text-sm font-medium text-danger" role="alert">
          {validationMessage}
        </p>
      )}
    </form>
  )
}
