import { jest } from '@jest/globals'
import type {
  CardDetails,
  CheckoutQuote,
  CreateCustomerProfile,
  CreateTransactionPayload,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'

const apiGet = jest.fn<(...args: unknown[]) => Promise<unknown>>()
const apiPost = jest.fn<(...args: unknown[]) => Promise<unknown>>()
const apiPatch = jest.fn<(...args: unknown[]) => Promise<unknown>>()
class ApiRequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}
await jest.unstable_mockModule('../../../shared/api/api-client', () => ({
  apiGet,
  apiPost,
  apiPatch,
  ApiRequestError,
}))

const encrypt = jest.fn<() => Promise<string>>()
class EncryptJWTMock {
  readonly payload: unknown

  constructor(payload: unknown) {
    this.payload = payload
  }
  setProtectedHeader = jest.fn(() => this)
  encrypt = encrypt
}
const importSPKI = jest.fn<(...args: unknown[]) => Promise<unknown>>()
await jest.unstable_mockModule('jose', () => ({ EncryptJWT: EncryptJWTMock, importSPKI }))
await jest.unstable_mockModule('../config/checkout.config', () => ({
  checkoutConfig: {
    wompiApiUrl: 'https://sandbox.wompi.co/v1',
    wompiPublicKey: 'pub_test_example',
  },
}))

const {
  createCardTransaction,
  getCheckoutQuote,
  getTransaction,
  getWompiAcceptance,
  saveCheckoutUser,
  tokenizeCard,
} = await import('./checkout.service')

const acceptance: WompiAcceptance = {
  acceptanceToken: 'acceptance-token',
  acceptanceUrl: 'https://example.test/terms',
  personalDataAuthToken: 'personal-data-token',
  personalDataAuthUrl: 'https://example.test/privacy',
  publicKey: 'pub_test_example',
}
const transaction: Transaction = {
  id: 'txn-1',
  reference: 'store-txn-1',
  amountInCents: 5000,
  subtotalInCents: 4000,
  taxRate: 0.19,
  taxInCents: 760,
  deliveryFeeInCents: 240,
  currency: 'COP',
  status: 'PENDING',
  statusMessage: null,
  createdAt: '2026-12-01T12:00:00.000Z',
  redirectUrl: null,
}
const quote: CheckoutQuote = {
  items: [],
  subtotalInCents: 4000,
  taxRate: 0.19,
  taxInCents: 760,
  deliveryFeeInCents: 240,
  amountInCents: 5000,
  currency: 'COP',
}
const profile: CreateCustomerProfile = {
  fullName: 'Ada Buyer',
  email: 'ADA@EXAMPLE.TEST ',
  phoneNumber: '573001112233',
  legalId: '123456789',
  legalIdType: 'CC',
}
const card: CardDetails = {
  number: '4111111111111111',
  cvc: '123',
  exp_month: '12',
  exp_year: '30',
  card_holder: 'Ada Buyer',
}
const transactionPayload: CreateTransactionPayload = {
  idempotencyKey: 'idempotency-key',
  userId: 'user-1',
  expectedAmountInCents: 5000,
  items: [{ productId: 'mug', quantity: 1 }],
  shippingAddress: {
    country: 'CO',
    addressLine: 'Calle 1',
    city: 'Bogota',
    department: 'Cundinamarca',
    postalCode: '110111',
    deliveryInstructions: '',
  },
  cardToken: 'card-token',
  installments: 1,
  acceptanceToken: 'acceptance-token',
  acceptPersonalAuth: 'personal-data-token',
  acceptedTerms: true,
  acceptedPersonalData: true,
}

describe('checkout API service', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    importSPKI.mockResolvedValue({ key: 'public key' })
    encrypt.mockResolvedValue('encrypted-card-payload')
  })

  it('creates a new user after a not-found lookup and updates an existing user', async () => {
    apiGet.mockRejectedValueOnce(new ApiRequestError('Not found', 404))
    apiPost.mockResolvedValueOnce({ success: true, data: { id: 'new-user' } })
    await expect(saveCheckoutUser(profile)).resolves.toBe('new-user')
    expect(apiGet).toHaveBeenCalledWith('/users/by-email', { email: 'ada@example.test' })
    expect(apiPost).toHaveBeenCalledWith('/users', { ...profile, email: 'ada@example.test' })

    apiGet.mockResolvedValueOnce({ success: true, data: { id: 'existing-user' } })
    apiPatch.mockResolvedValueOnce({ success: true, data: { id: 'existing-user' } })
    await expect(saveCheckoutUser(profile)).resolves.toBe('existing-user')
    expect(apiPatch).toHaveBeenCalledWith(
      '/users/existing-user',
      { ...profile, email: 'ada@example.test' },
    )
  })

  it('rejects invalid profile lookup and persistence responses', async () => {
    apiGet.mockResolvedValueOnce({ success: false, data: null })
    await expect(saveCheckoutUser(profile)).rejects.toThrow(
      'La API no devolvió el perfil del cliente.',
    )

    apiGet.mockRejectedValueOnce(new ApiRequestError('Unavailable', 503))
    await expect(saveCheckoutUser(profile)).rejects.toThrow('Unavailable')

    apiGet.mockRejectedValueOnce(new ApiRequestError('Not found', 404))
    apiPost.mockResolvedValueOnce({ success: false, data: null })
    await expect(saveCheckoutUser(profile)).rejects.toThrow(
      'La API no devolvió el perfil del cliente guardado.',
    )
  })

  it('validates Wompi acceptance configuration returned by the API', async () => {
    const signal = new AbortController().signal
    apiGet.mockResolvedValueOnce({ success: true, data: acceptance })
    await expect(getWompiAcceptance(signal)).resolves.toEqual(acceptance)
    expect(apiGet).toHaveBeenCalledWith('/transactions/acceptance', {}, signal)

    apiGet.mockResolvedValueOnce({ success: false, data: null })
    await expect(getWompiAcceptance(signal)).rejects.toThrow(
      'La API no devolvió la configuración de aceptación de Wompi.',
    )
    apiGet.mockResolvedValueOnce({
      success: true,
      data: { ...acceptance, publicKey: 'different-key' },
    })
    await expect(getWompiAcceptance(signal)).rejects.toThrow(
      'VITE_WOMPI_PUBLIC_KEY no coincide',
    )
  })

  it('encrypts card details in the browser and sends only the JWE to the API', async () => {
    apiGet.mockResolvedValueOnce({
      success: true,
      data: { publicKey: '-----BEGIN PUBLIC KEY-----' },
    })
    apiPost.mockResolvedValueOnce({
      success: true,
      data: { token: 'tok_test_123' },
    })

    await expect(tokenizeCard(card)).resolves.toBe('tok_test_123')
    expect(importSPKI).toHaveBeenCalledWith('-----BEGIN PUBLIC KEY-----', 'RSA-OAEP-256')
    expect(encrypt).toHaveBeenCalled()
    expect(apiGet).toHaveBeenCalledWith('/transactions/tokenization-key')
    expect(apiPost).toHaveBeenCalledWith('/transactions/tokenize-card', {
      payload: 'encrypted-card-payload',
    })
  })

  it('surfaces invalid tokenization key and token responses', async () => {
    apiGet.mockResolvedValueOnce({ success: false, data: null })
    await expect(tokenizeCard(card)).rejects.toThrow(
      'La API no devolvió la llave de tokenización de Wompi.',
    )

    apiGet.mockResolvedValueOnce({ success: true, data: { publicKey: '' } })
    await expect(tokenizeCard(card)).rejects.toThrow(
      'La API no devolvió la llave de tokenización de Wompi.',
    )

    apiGet.mockResolvedValueOnce({ success: true, data: { publicKey: 'pem' } })
    apiPost.mockResolvedValueOnce({ success: false, data: null })
    await expect(tokenizeCard(card)).rejects.toThrow(
      'La API no devolvió el token de la tarjeta.',
    )

    apiGet.mockRejectedValueOnce(new Error('API offline'))
    await expect(tokenizeCard(card)).rejects.toThrow('API offline')
  })

  it('delegates transaction creation, quote, and status requests and validates responses', async () => {
    apiPost.mockResolvedValueOnce({ success: true, data: transaction })
    await expect(createCardTransaction(transactionPayload)).resolves.toEqual(transaction)
    expect(apiPost).toHaveBeenCalledWith('/transactions', transactionPayload)

    apiPost.mockResolvedValueOnce({ success: true, data: quote })
    await expect(getCheckoutQuote([{ productId: 'mug', quantity: 1 }])).resolves.toEqual(quote)
    expect(apiPost).toHaveBeenCalledWith('/transactions/quote', {
      items: [{ productId: 'mug', quantity: 1 }],
    })
    apiPost.mockResolvedValueOnce({ success: false, data: null })
    await expect(createCardTransaction(transactionPayload)).rejects.toThrow(
      'La API no devolvió la transacción creada.',
    )
    apiPost.mockResolvedValueOnce({ success: false, data: null })
    await expect(getCheckoutQuote([])).rejects.toThrow(
      'La API no devolvió el resumen de la compra.',
    )

    const signal = new AbortController().signal
    apiGet.mockResolvedValueOnce({ success: true, data: transaction })
    await expect(getTransaction('txn/1', signal)).resolves.toEqual(transaction)
    expect(apiGet).toHaveBeenLastCalledWith('/transactions/txn%2F1', {}, signal)
    apiGet.mockResolvedValueOnce({ success: false, data: null })
    await expect(getTransaction('missing', signal)).rejects.toThrow(
      'La API no devolvió el estado de la transacción.',
    )
  })
})
