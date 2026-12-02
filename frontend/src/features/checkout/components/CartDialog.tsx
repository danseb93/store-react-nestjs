import { Icon } from '../../../shared/components/Icon'
import type { CartDialogProps } from '../interfaces/checkout-ui.interface'
import { formatPrice } from '../../products/utils/formatPrice'
import { useCartDialog } from '../hooks/useCartDialog'
import { CartEmptyState } from './CartEmptyState'
import { CartItemRow } from './CartItemRow'

export function CartDialog({
  items,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: CartDialogProps) {
  const { total } = useCartDialog(items, onClose)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        aria-labelledby="cart-dialog-title"
        aria-modal="true"
        className="cart-drawer-enter flex h-full max-h-screen w-full max-w-lg flex-col overflow-hidden rounded-l-[28px] bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex items-start justify-between border-b border-line px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Tu selección
            </p>
            <h2
              className="mt-1 text-2xl font-extrabold tracking-tight text-ink"
              id="cart-dialog-title"
            >
              Carrito
            </h2>
          </div>
          <button
            aria-label="Cerrar carrito"
            className="grid size-10 place-items-center rounded-full bg-surface-muted text-muted transition hover:text-ink"
            onClick={onClose}
            type="button"
          >
            <Icon className="size-5" name="close" />
          </button>
        </div>

        {items.length === 0 ? (
          <CartEmptyState onClose={onClose} />
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6 sm:px-8">
              {items.map((item) => (
                <CartItemRow
                  item={item}
                  key={item.product.id}
                  onRemove={onRemove}
                  onUpdateQuantity={onUpdateQuantity}
                />
              ))}
            </ul>

            <div className="mt-auto border-t border-line bg-brand-pale px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-muted">
                  Total estimado
                </span>
                <span className="text-xl font-extrabold tracking-tight text-ink">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                El total final se calcula en el servidor antes del cobro.
              </p>
              <button
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong"
                onClick={onCheckout}
                type="button"
              >
                Continuar al pago
                <Icon className="size-4" name="chevron-right" />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
