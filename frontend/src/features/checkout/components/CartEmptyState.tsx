import { Icon } from '../../../shared/components/Icon'

interface CartEmptyStateProps {
  onClose: () => void
}

export function CartEmptyState({ onClose }: CartEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center sm:px-8">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Icon className="size-7" name="bag" />
      </span>
      <p className="mt-4 font-bold text-ink">Tu carrito está vacío</p>
      <p className="mt-1 text-sm text-muted">
        Explora el catálogo y agrega tus productos favoritos.
      </p>
      <button
        className="mt-6 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-strong"
        onClick={onClose}
        type="button"
      >
        Volver al catálogo
      </button>
    </div>
  )
}
