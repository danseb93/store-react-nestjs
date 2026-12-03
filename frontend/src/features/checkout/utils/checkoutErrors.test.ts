import { getCheckoutErrorMessage } from './checkoutErrors'

describe('checkout error messages', () => {
  it('surfaces expected errors and provides a fallback for non-error values', () => {
    expect(getCheckoutErrorMessage(new Error('Payment failed'))).toBe(
      'Payment failed',
    )
    expect(getCheckoutErrorMessage('unexpected')).toBe(
      'No fue posible procesar el pago. Inténtalo nuevamente.',
    )
  })
})
