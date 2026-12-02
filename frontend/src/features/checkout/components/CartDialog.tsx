import { useEffect } from 'react'
import { Icon } from '../../../shared/components/Icon'
import type { CartItem } from '../types/checkout.types'
import { formatPrice } from '../../products/utils/formatPrice'

interface CartDialogProps {
  items: CartItem[]
  onClose: () => void
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  onCheckout: () => void
}

export function CartDialog({
  items,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: CartDialogProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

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
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6 sm:px-8">
              {items.map(({ product, quantity }) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 py-5"
                  key={product.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{product.name}</p>
                    <p className="mt-1 text-sm text-muted">
                      {formatPrice(product.price)} por unidad
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      aria-label={`Quitar una unidad de ${product.name}`}
                      className="grid size-9 place-items-center rounded-xl border border-line text-muted transition hover:border-brand/40 hover:text-brand"
                      onClick={() =>
                        onUpdateQuantity(product.id, Math.max(1, quantity - 1))
                      }
                      type="button"
                    >
                      <Icon className="size-4" name="minus" />
                    </button>
                    <span
                      aria-label={`Cantidad: ${quantity}`}
                      className="w-7 text-center text-sm font-bold text-ink"
                    >
                      {quantity}
                    </span>
                    <button
                      aria-label={`Agregar una unidad de ${product.name}`}
                      className="grid size-9 place-items-center rounded-xl border border-line text-muted transition hover:border-brand/40 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={quantity >= product.quantity}
                      onClick={() =>
                        onUpdateQuantity(product.id, quantity + 1)
                      }
                      type="button"
                    >
                      <Icon className="size-4" name="plus" />
                    </button>
                    <button
                      aria-label={`Eliminar ${product.name} del carrito`}
                      className="ml-1 grid size-9 place-items-center rounded-xl text-danger transition hover:bg-danger-soft"
                      onClick={() => onRemove(product.id)}
                      type="button"
                    >
                      <Icon className="size-4" name="close" />
                    </button>
                  </div>
                  <p className="w-full text-right text-sm font-extrabold text-ink sm:w-auto">
                    {formatPrice(product.price * quantity)}
                  </p>
                </li>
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
