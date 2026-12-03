import { checkoutConfig } from './checkout.config'

describe('checkout runtime configuration', () => {
  it('uses the sandbox endpoint and safely allows missing Vite environment values', () => {
    expect(checkoutConfig.wompiApiUrl).toBe('https://sandbox.wompi.co/v1')
    expect(checkoutConfig.wompiPublicKey).toBeUndefined()
  })
})
