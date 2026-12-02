import { Icon } from '../../../shared/components/Icon'
import { useProductDetails } from '../hooks/useProductDetails'
import type { ProductDetailsProps } from '../interfaces/product-ui.interface'
import { formatPrice } from '../utils/formatPrice'

export function ProductDetailsContent({ product, onAddToCart }: ProductDetailsProps) {
  const images = product.images.slice(0, 2)
  const details = useProductDetails(images.length)
  const isAvailable = product.quantity > 0

  return (
    <>
      <div className="relative h-[52vh] min-h-72 max-h-[38rem] bg-surface-muted p-3 sm:min-h-80">
        {images.length > 0 ? (
          <>
            {images.map((image, imageIndex) => (
              <img alt={imageIndex === details.currentImageIndex ? `${product.name} - imagen ${details.currentImageIndex + 1} de ${images.length}` : ''} aria-hidden={imageIndex !== details.currentImageIndex} className={`absolute inset-3 size-[calc(100%-1.5rem)] cursor-zoom-in rounded-2xl object-contain transition-opacity duration-1000 ease-in-out ${imageIndex === details.currentImageIndex ? 'opacity-100' : 'opacity-0'}`} key={`${image}-${imageIndex}`} onClick={() => details.setIsImageExpanded(true)} src={image} />
            ))}
            {images.length > 1 && !details.isImageExpanded && (
              <>
                <button aria-label="Ver imagen anterior" className="absolute left-5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-surface/85 text-ink shadow" onClick={details.previousImage} type="button"><Icon className="size-5" name="chevron-left" /></button>
                <button aria-label="Ver siguiente imagen" className="absolute right-5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-surface/85 text-ink shadow" onClick={details.nextImage} type="button"><Icon className="size-5" name="chevron-right" /></button>
                <div aria-label={`Imagen ${details.currentImageIndex + 1} de ${images.length}`} className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5" role="status">
                  {images.map((image, index) => <button aria-label={`Mostrar imagen ${index + 1}`} aria-current={index === details.currentImageIndex} className={`size-2.5 rounded-full ${index === details.currentImageIndex ? 'bg-white' : 'bg-white/55'}`} key={`${image}-${index}`} onClick={() => details.setCurrentImageIndex(index)} type="button" />)}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-2xl bg-brand-soft"><span className="absolute -right-10 -top-20 size-72 rounded-full bg-surface/50" /><span className="absolute -bottom-24 -left-8 size-64 rounded-full border-[36px] border-surface/30" /><span className="relative grid size-28 place-items-center rounded-[32px] bg-surface/80 text-brand shadow-xl"><Icon className="size-12" name="box" /></span></div>
        )}
        <span className={`absolute left-6 top-6 rounded-full px-3 py-1.5 text-xs font-bold ${isAvailable ? 'bg-surface/90 text-success' : 'bg-surface/90 text-muted'}`}>{isAvailable ? 'Disponible' : 'Agotado'}</span>
      </div>
      <div className="p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Detalle del producto</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl" id="product-dialog-title">{product.name}</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{product.description}</p>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-t border-line pt-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Precio</p><p className="mt-1 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{formatPrice(product.price)}</p></div>
          <button aria-label={`Agregar ${product.name} al carrito`} className="grid size-10 shrink-0 place-items-center rounded-full border border-brand/20 bg-brand-soft text-brand transition hover:border-brand/40 hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40" disabled={!isAvailable} onClick={() => onAddToCart(product)} type="button"><Icon className="size-5" name="bag-plus" /></button>
          <p className="text-right text-xs font-medium text-muted sm:text-sm">{isAvailable ? `${product.quantity} disponibles` : 'Sin unidades disponibles'}</p>
        </div>
      </div>
      {details.isImageExpanded && images.length > 0 && (
        <div aria-label="Imagen ampliada del producto" aria-modal="true" className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-ink/90 p-4 pb-24 backdrop-blur-sm" onClick={() => details.setIsImageExpanded(false)} role="dialog">
          <button aria-label="Cerrar imagen ampliada" className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-surface/15 text-white" onClick={() => details.setIsImageExpanded(false)} type="button"><Icon className="size-6" name="close" /></button>
          <img alt={`${product.name} - imagen ampliada`} className="max-h-[calc(100vh-7rem)] max-w-full rounded-xl object-contain" onClick={(event) => event.stopPropagation()} src={images[details.currentImageIndex]} />
          {images.length > 1 && <div aria-label="Navegación de imágenes" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 rounded-xl bg-black/30 p-2" role="group">{images.map((image, index) => <button aria-label={`Mostrar imagen ampliada ${index + 1}`} aria-pressed={index === details.currentImageIndex} className={`size-14 overflow-hidden rounded-lg border-2 ${index === details.currentImageIndex ? 'border-white' : 'border-white/30'}`} key={index} onClick={(event) => { event.stopPropagation(); details.setCurrentImageIndex(index) }} type="button"><img alt="" aria-hidden="true" className="size-full object-cover" src={image} /></button>)}</div>}
        </div>
      )}
    </>
  )
}
