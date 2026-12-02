import { useEffect } from 'react'
import { Icon } from '../../../shared/components/Icon'
import { useProduct } from '../hooks/useProduct'
import type { Product } from '../types/product.types'
import { formatPrice } from '../utils/formatPrice'

interface ProductDetailsDialogProps {
  productId: string
  onClose: () => void
  onAddToCart: (product: Product) => void
}

export function ProductDetailsDialog({
  productId,
  onClose,
  onAddToCart,
}: ProductDetailsDialogProps) {
  const { product, error, isLoading } = useProduct(productId)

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        aria-labelledby="product-dialog-title"
        aria-modal="true"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[28px] bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <button
          aria-label="Cerrar detalle"
          className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-surface/90 text-muted shadow-sm transition hover:bg-surface hover:text-ink"
          onClick={onClose}
          type="button"
        >
          <Icon className="size-5" name="close" />
        </button>

        {isLoading && (
          <div className="grid min-h-80 place-items-center text-sm font-medium text-muted">
            Cargando detalle del producto…
          </div>
        )}
        {error && (
          <div className="px-6 py-16 text-center">
            <p className="font-bold text-ink">No pudimos cargar este producto.</p>
            <p className="mt-2 text-sm text-muted">{error}</p>
          </div>
        )}
        {product && (
          <ProductDetails onAddToCart={onAddToCart} product={product} />
        )}
      </section>
    </div>
  )
}

function ProductDetails({
  product,
  onAddToCart,
}: {
  product: Product
  onAddToCart: (product: Product) => void
}) {
  const isAvailable = product.quantity > 0

  return (
    <>
      {product.images.length > 0 ? (
        <div
          className={`grid h-56 gap-2 bg-surface-muted p-3 sm:h-64 ${
            product.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {product.images.slice(0, 2).map((image, index) => (
            <img
              alt={`${product.name} - imagen ${index + 1}`}
              className="size-full rounded-2xl object-cover"
              key={image}
              src={image}
            />
          ))}
        </div>
      ) : (
        <div className="relative flex h-56 items-center justify-center overflow-hidden bg-brand-soft sm:h-64">
          <span className="absolute -right-10 -top-20 size-72 rounded-full bg-surface/50" />
          <span className="absolute -bottom-24 -left-8 size-64 rounded-full border-[36px] border-surface/30" />
          <span className="relative grid size-28 place-items-center rounded-[32px] bg-surface/80 text-brand shadow-xl shadow-brand/10">
            <Icon className="size-12" name="box" />
          </span>
        </div>
      )}
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Detalle del producto
            </p>
            <h2
              className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              id="product-dialog-title"
            >
              {product.name}
            </h2>
          </div>
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
              isAvailable ? 'bg-success-soft text-success' : 'bg-surface-muted text-muted'
            }`}
          >
            {isAvailable ? 'Disponible' : 'Agotado'}
          </span>
        </div>
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted">
          {product.description}
        </p>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
              Precio
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
              {formatPrice(product.price)}
            </p>
          </div>
          <p className="text-sm font-medium text-muted">
            {isAvailable ? `${product.quantity} unidades disponibles` : 'Sin unidades disponibles'}
          </p>
        </div>
        <button
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!isAvailable}
          onClick={() => onAddToCart(product)}
          type="button"
        >
          <Icon className="size-4" name="bag" />
          Agregar al carrito
        </button>
      </div>
    </>
  )
}
