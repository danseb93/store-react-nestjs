export function getCheckoutErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No fue posible procesar el pago. Inténtalo nuevamente.'
}
