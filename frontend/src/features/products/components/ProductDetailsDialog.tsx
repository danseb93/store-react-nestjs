import { useEffect } from 'react'
import { Icon } from '../../../shared/components/Icon'
import { useProduct } from '../hooks/useProduct'
import type { ProductDetailsDialogProps } from '../interfaces/product-ui.interface'
import { ProductDetailsContent } from './ProductDetailsContent'

export function ProductDetailsDialog({ productId, onClose, onAddToCart }: ProductDetailsDialogProps) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-sm" onClick={onClose}>
      <section aria-labelledby="product-dialog-title" aria-modal="true" className="relative my-auto max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-surface shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog">
        <button aria-label="Cerrar detalle" className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-surface/90 text-muted shadow-sm transition hover:bg-surface hover:text-ink" onClick={onClose} type="button"><Icon className="size-5" name="close" /></button>
        {isLoading && <div className="grid min-h-80 place-items-center text-sm font-medium text-muted">Cargando detalle del producto…</div>}
        {error && <div className="px-6 py-16 text-center"><p className="font-bold text-ink">No pudimos cargar este producto.</p><p className="mt-2 text-sm text-muted">{error}</p></div>}
        {product && <ProductDetailsContent key={product.id} onAddToCart={onAddToCart} product={product} />}
      </section>
    </div>
  )
}
