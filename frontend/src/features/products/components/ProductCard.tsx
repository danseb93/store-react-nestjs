import { Icon } from '../../../shared/components/Icon'
import type { Product } from '../types/product.types'
import { formatPrice } from '../utils/formatPrice'

const artworkStyles = [
  'bg-brand-soft text-brand',
  'bg-accent-soft text-accent',
  'bg-success-soft text-success',
  'bg-surface-muted text-muted',
]

interface ProductCardProps {
  product: Product
  index: number
  onSelect: (product: Product) => void
}

export function ProductCard({ product, index, onSelect }: ProductCardProps) {
  const artworkStyle = artworkStyles[index % artworkStyles.length]
  const isAvailable = product.quantity > 0

  return (
    <button
      className="group overflow-hidden rounded-3xl border border-line bg-surface text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-xl focus-visible:outline-brand"
      onClick={() => onSelect(product)}
      type="button"
    >
      <div className={`relative mx-3 mt-3 flex h-48 items-center justify-center overflow-hidden rounded-[22px] ${artworkStyle}`}>
        {product.images[0] ? (
          <img
            alt={product.name}
            className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            src={product.images[0]}
          />
        ) : (
          <>
            <span className="absolute -right-7 -top-10 size-40 rounded-full bg-surface/40 transition duration-500 group-hover:scale-125" />
            <span className="absolute -bottom-16 -left-7 size-44 rounded-full border-[24px] border-surface/30" />
            <span className="relative grid size-24 place-items-center rounded-[28px] bg-surface/75 shadow-lg transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-105">
              <Icon className="size-10" name="box" />
            </span>
          </>
        )}
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-bold ${
            isAvailable
              ? 'bg-surface/85 text-success'
              : 'bg-surface/85 text-muted'
          }`}
        >
          {isAvailable ? 'Disponible' : 'Agotado'}
        </span>
        <span className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full bg-surface/80 text-muted transition group-hover:bg-brand group-hover:text-surface">
          <Icon className="size-4" name="chevron-right" />
        </span>
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-[17px] font-bold tracking-tight text-ink transition group-hover:text-brand">
            {product.name}
          </h3>
          <span className="mt-1 size-2 shrink-0 rounded-full bg-brand/35" />
        </div>
        <p className="mb-5 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
          {product.description}
        </p>
        <div className="flex items-end justify-between border-t border-line pt-4">
          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
              Precio
            </p>
            <p className="text-lg font-extrabold tracking-tight text-ink">
              {formatPrice(product.price)}
            </p>
          </div>
          <p className="text-xs font-medium text-muted">
            {isAvailable ? `${product.quantity} en stock` : 'Sin stock'}
          </p>
        </div>
      </div>
    </button>
  )
}
