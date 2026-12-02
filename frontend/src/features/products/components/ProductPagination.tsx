import { Icon } from '../../../shared/components/Icon'

interface ProductPaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function ProductPagination({
  page,
  totalPages,
  onChange,
}: ProductPaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginación de productos" className="mt-10 flex items-center justify-center gap-3">
      <button
        aria-label="Página anterior"
        className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        type="button"
      >
        <Icon className="size-4" name="chevron-left" />
      </button>
      <span className="px-2 text-sm font-semibold text-muted">
        Página <span className="text-ink">{page}</span> de{' '}
        <span className="text-ink">{totalPages}</span>
      </span>
      <button
        aria-label="Página siguiente"
        className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-muted transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        type="button"
      >
        <Icon className="size-4" name="chevron-right" />
      </button>
    </nav>
  )
}
