import { checkoutConfig } from './checkout.config'

describe('checkout runtime configuration', () => {
  it('safely allows a missing Vite public key', () => {
    expect(checkoutConfig.wompiPublicKey).toBeUndefined()
  })
})
