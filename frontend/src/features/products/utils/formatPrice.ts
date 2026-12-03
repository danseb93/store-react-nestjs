const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 2,
})

export function formatPrice(price: number): string {
  return copFormatter.format(price)
}

export function parsePrice(value: string): number | undefined {
  if (!value.trim()) return undefined

  const price = Number(value.replace(/\./g, ''))
  return Number.isFinite(price) && price >= 0 ? price : undefined
}

export function formatPriceInput(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
