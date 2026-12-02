import { Icon } from '../../../shared/components/Icon'
import { formatPrice } from '../../products/utils/formatPrice'
import type { CartItem } from '../types/checkout.types'

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { product, quantity } = item

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-5">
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
          onClick={() => onUpdateQuantity(product.id, Math.max(1, quantity - 1))}
          type="button"
        >
          <Icon className="size-4" name="minus" />
        </button>
        <span aria-label={`Cantidad: ${quantity}`} className="w-7 text-center text-sm font-bold text-ink">
          {quantity}
        </span>
        <button
          aria-label={`Agregar una unidad de ${product.name}`}
          className="grid size-9 place-items-center rounded-xl border border-line text-muted transition hover:border-brand/40 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
          disabled={quantity >= product.quantity}
          onClick={() => onUpdateQuantity(product.id, quantity + 1)}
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
  )
}
