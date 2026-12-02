import { useEffect, useState } from 'react'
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
  onAddToCart: (product: Product) => void
}

export function ProductCard({
  product,
  index,
  onSelect,
  onAddToCart,
}: ProductCardProps) {
  const artworkStyle = artworkStyles[index % artworkStyles.length]
  const isAvailable = product.quantity > 0
  const [isHovered, setIsHovered] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const images = product.images.slice(0, 2)

  useEffect(() => {
    if (!isHovered || images.length < 2) return

    const intervalId = window.setInterval(() => {
      setCurrentImageIndex((current) => (current + 1) % images.length)
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [images.length, isHovered])

  return (
    <article
      className="group overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setCurrentImageIndex(0)
      }}
    >
      <button
        aria-label={`Ver detalles de ${product.name}`}
        className="block w-full text-left focus-visible:outline-brand"
        onClick={() => onSelect(product)}
        type="button"
      >
        <div className={`relative mx-3 mt-3 flex h-48 items-center justify-center overflow-hidden rounded-[22px] ${artworkStyle}`}>
          {images.length > 0 ? (
            images.map((image, imageIndex) => (
              <img
                alt={imageIndex === currentImageIndex ? product.name : ''}
                aria-hidden={imageIndex !== currentImageIndex}
                className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out motion-reduce:transition-none group-hover:scale-105 ${
                  imageIndex === currentImageIndex ? 'opacity-100' : 'opacity-0'
                }`}
                key={`${image}-${imageIndex}`}
                loading={imageIndex === 0 ? 'lazy' : 'eager'}
                src={image}
              />
            ))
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
        </div>

        <div className="px-5 pb-4 pt-5">
          <h3 className="line-clamp-1 text-[17px] font-bold tracking-tight text-ink transition group-hover:text-brand">
            {product.name}
          </h3>
        </div>
      </button>
      <div className="px-5 pb-5">
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
              Precio
            </p>
            <p className="text-lg font-extrabold tracking-tight text-ink">
              {formatPrice(product.price)}
            </p>
          </div>
          <button
            aria-label={`Agregar ${product.name} al carrito`}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-brand/20 bg-brand-soft text-brand transition hover:border-brand/40 hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!isAvailable}
            onClick={() => onAddToCart(product)}
            type="button"
          >
            <Icon className="size-5" name="bag-plus" />
          </button>
          <p className="text-right text-xs font-medium text-muted">
            {isAvailable ? `${product.quantity} en stock` : 'Sin stock'}
          </p>
        </div>
      </div>
    </article>
  )
}
