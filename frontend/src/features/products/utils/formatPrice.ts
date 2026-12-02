const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export function formatPrice(price: number): string {
  return copFormatter.format(price)
}

export function parsePrice(value: string): number | undefined {
  if (!value.trim()) return undefined

  const price = Number(value)
  return Number.isFinite(price) && price >= 0 ? price : undefined
}
