import { act, render, screen, waitFor } from '@testing-library/react'
import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { jest } from '@jest/globals'
import { store } from '../../../shared/store/store'
import {
  clearCheckoutRecovery,
  saveCheckoutRecovery,
} from '../../../shared/store/checkoutRecoverySlice'
import {
  clearCheckoutDraft,
} from '../../../shared/store/checkoutDraftSlice'
import type {
  CheckoutQuote,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'
import type { FormEvent } from 'react'

const acceptance: WompiAcceptance = {
  acceptanceToken: 'acceptance-token',
  acceptanceUrl: 'https://example.test/terms',
  personalDataAuthToken: 'personal-data-token',
  personalDataAuthUrl: 'https://example.test/privacy',
}

const quote: CheckoutQuote = {
  items: [
    {
      productId: 'product-1',
      productName: 'Test product',
      quantity: 1,
      unitPriceInCents: 5000,
      lineTotalInCents: 5000,
    },
  ],
  subtotalInCents: 5000,
  taxRate: 0.19,
  taxInCents: 950,
  deliveryFeeInCents: 2000,
  amountInCents: 7950,
  currency: 'COP',
}

const transaction: Transaction = {
  id: 'transaction-1',
  reference: 'store-transaction-1',
  amountInCents: 7950,
  subtotalInCents: 5000,
  taxRate: 0.19,
  taxInCents: 950,
  deliveryFeeInCents: 2000,
  currency: 'COP',
  status: 'PENDING',
  statusMessage: 'Pago en proceso',
  createdAt: '2026-12-02T10:00:00.000Z',
  redirectUrl: null,
}

const services = {
  createCardTransaction: jest.fn<(...args: unknown[]) => Promise<Transaction>>(),
  getCheckoutQuote: jest.fn<(...args: unknown[]) => Promise<CheckoutQuote>>(),
  getTransaction: jest.fn<(...args: unknown[]) => Promise<Transaction>>(),
  saveCheckoutUser: jest.fn<(...args: unknown[]) => Promise<string>>(),
  tokenizeCard: jest.fn<(...args: unknown[]) => Promise<string>>(),
}

const polling = {
  error: null as string | null,
  retry: jest.fn(),
}

const acceptanceHook = {
  acceptance: acceptance as WompiAcceptance | null,
  isLoading: false,
  error: null as string | null,
  reload: jest.fn(),
}

await jest.unstable_mockModule('../services/checkout.service', () => services)
await jest.unstable_mockModule('./useCheckoutPolling', () => ({
  useCheckoutPolling: () => polling,
}))
await jest.unstable_mockModule('./useCheckoutAcceptance', () => ({
  useCheckoutAcceptance: () => acceptanceHook,
}))

const { useCheckout } = await import('./useCheckout')

const product = {
  id: 'product-1',
  name: 'Test product',
  description: 'A test product',
  quantity: 3,
  price: 50,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}
const items = [{ product, quantity: 1 }]

const checkoutRef: { current: ReturnType<typeof useCheckout> | null } = {
  current: null,
}
let onClose: jest.Mock
let onApproved: jest.Mock

function Harness() {
  const checkout = useCheckout(items, onClose, onApproved)
  useEffect(() => {
    checkoutRef.current = checkout
  }, [checkout])
  return <output data-testid="checkout-state">{checkout.step}</output>
}

function getCheckout() {
  if (!checkoutRef.current) {
    throw new Error('Checkout hook has not been rendered')
  }
  return checkoutRef.current
}

function renderCheckout() {
  render(
    <Provider store={store}>
      <Harness />
    </Provider>,
  )
}

function event() {
  return { preventDefault: jest.fn() } as unknown as FormEvent<HTMLFormElement>
}

function fillValidPayment() {
  act(() => {
    getCheckout().handleIdentificationSubmit(event())
    getCheckout().handleDeliverySubmit(event())
    getCheckout().updatePayment('cardHolder', 'Test Buyer')
    getCheckout().updatePayment('cardNumber', '4111 1111 1111 1111')
    getCheckout().updatePayment('expirationMonth', '12')
    getCheckout().updatePayment('expirationYear', '30')
    getCheckout().updatePayment('cvc', '123')
    getCheckout().setAcceptedTerms(true)
    getCheckout().setAcceptedPersonalData(true)
  })
}

describe('checkout behavior', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    acceptanceHook.acceptance = acceptance
    acceptanceHook.error = null
    polling.error = null
    store.dispatch(clearCheckoutRecovery())
    store.dispatch(clearCheckoutDraft())
    window.localStorage.clear()
    checkoutRef.current = null
    onClose = jest.fn()
    onApproved = jest.fn()
    services.getCheckoutQuote.mockResolvedValue(quote)
    services.tokenizeCard.mockResolvedValue('card-token')
    services.saveCheckoutUser.mockResolvedValue('user-1')
    services.createCardTransaction.mockResolvedValue(transaction)
    services.getTransaction.mockResolvedValue(transaction)
  })

  it('moves from identification through delivery to payment and validates card agreements', async () => {
    renderCheckout()

    expect(screen.getByTestId('checkout-state')).toHaveTextContent('identification')
    act(() => getCheckout().handleIdentificationSubmit(event()))
    expect(screen.getByTestId('checkout-state')).toHaveTextContent('delivery')
    act(() => getCheckout().handleDeliverySubmit(event()))
    expect(screen.getByTestId('checkout-state')).toHaveTextContent('payment')

    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().formError).toBe('Debes aceptar ambos documentos para continuar.')
    expect(services.getCheckoutQuote).not.toHaveBeenCalled()

    act(() => {
      getCheckout().setAcceptedTerms(true)
      getCheckout().setAcceptedPersonalData(true)
      getCheckout().updatePayment('cardHolder', '  ab  ')
    })
    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().formError).toBe('El nombre de la tarjeta es incorrecto.')
    expect(services.getCheckoutQuote).not.toHaveBeenCalled()

    act(() => {
      getCheckout().updatePayment('cardHolder', 'Test Buyer')
      getCheckout().updatePayment('cardNumber', '4111')
    })
    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().formError).toBe('Ingresa un número de tarjeta válido.')
  })

  it('shows quote failures and only advances when the server returns a quote', async () => {
    renderCheckout()
    fillValidPayment()
    services.getCheckoutQuote.mockRejectedValue(new Error('Stock insuficiente'))

    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().step).toBe('payment')
    expect(getCheckout().formError).toBe('Stock insuficiente')

    services.getCheckoutQuote.mockResolvedValue(quote)
    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().step).toBe('summary')
    expect(getCheckout().quote).toEqual(quote)
  })

  it('persists delivery and non-sensitive checkout details without card credentials', () => {
    renderCheckout()
    act(() => {
      getCheckout().updateDelivery('recipientName', 'Ada Buyer')
      getCheckout().updateDelivery('customerEmail', 'ada@example.test')
      getCheckout().updatePayment('cardHolder', 'Ada Buyer')
      getCheckout().updatePayment('cardNumber', '4111111111111111')
      getCheckout().updatePayment('cvc', '123')
    })

    const savedDraft = JSON.parse(
      window.localStorage.getItem('nube-market-checkout-draft') ?? 'null',
    )
    expect(savedDraft.delivery.recipientName).toBe('Ada Buyer')
    expect(savedDraft.delivery.customerEmail).toBe('ada@example.test')
    expect(savedDraft).not.toHaveProperty('cardHolder')
    expect(savedDraft).not.toHaveProperty('cardNumber')
    expect(savedDraft).not.toHaveProperty('cvc')
    expect(savedDraft).not.toHaveProperty('expirationMonth')
    expect(getCheckout().form.cardNumber).toBe('4111111111111111')
  })

  it('clears saved recovery after presenting a final approved transaction', async () => {
    renderCheckout()
    fillValidPayment()
    await act(async () => getCheckout().handlePaymentSubmit(event()))

    services.createCardTransaction.mockResolvedValue({
      ...transaction,
      status: 'APPROVED',
      statusMessage: 'Pago aprobado',
    })
    await act(async () => getCheckout().handleConfirmPayment())

    expect(services.tokenizeCard).toHaveBeenCalledWith(
      expect.objectContaining({ number: '4111 1111 1111 1111', cvc: '123' }),
    )
    expect(services.saveCheckoutUser.mock.invocationCallOrder[0]).toBeLessThan(
      services.tokenizeCard.mock.invocationCallOrder[0],
    )
    expect(services.createCardTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        expectedAmountInCents: quote.amountInCents,
        userId: 'user-1',
        acceptedTerms: true,
        acceptedPersonalData: true,
      }),
    )
    expect(getCheckout().step).toBe('status')
    expect(getCheckout().isFinal).toBe(true)
    expect(getCheckout().isPending).toBe(false)
    expect(onApproved).toHaveBeenCalledTimes(1)
    expect(store.getState().checkoutRecovery).toBeNull()
    expect(window.localStorage.getItem('nube-market-checkout-recovery')).toBeNull()
  })

  it('shows payment progress immediately and validates after tokenization completes', async () => {
    renderCheckout()
    fillValidPayment()
    await act(async () => getCheckout().handlePaymentSubmit(event()))

    let resolveTokenization!: (token: string) => void
    let resolveTransaction!: (result: Transaction) => void
    services.tokenizeCard.mockReturnValue(
      new Promise((resolve) => {
        resolveTokenization = resolve
      }),
    )
    services.createCardTransaction.mockReturnValue(
      new Promise((resolve) => {
        resolveTransaction = resolve
      }),
    )

    let confirmation!: Promise<void>
    act(() => {
      confirmation = getCheckout().handleConfirmPayment()
    })
    expect(getCheckout().step).toBe('status')
    expect(getCheckout().paymentProgress).toBe('processing')

    await waitFor(() => expect(services.tokenizeCard).toHaveBeenCalled())
    expect(getCheckout().paymentProgress).toBe('processing')

    await act(async () => {
      resolveTokenization('card-token')
      await Promise.resolve()
    })
    await waitFor(() => expect(services.createCardTransaction).toHaveBeenCalled())
    expect(getCheckout().paymentProgress).toBe('validating')

    await act(async () => {
      resolveTransaction(transaction)
      await confirmation
    })
    expect(getCheckout().transaction).toEqual(transaction)
    expect(getCheckout().paymentProgress).toBeNull()
  })

  it('keeps the payment step when tokenization fails before a transaction is sent', async () => {
    renderCheckout()
    fillValidPayment()
    await act(async () => getCheckout().handlePaymentSubmit(event()))
    services.tokenizeCard.mockRejectedValue(new Error('Tokenización rechazada'))

    await act(async () => getCheckout().handleConfirmPayment())

    expect(getCheckout().step).toBe('payment')
    expect(getCheckout().formError).toBe('Tokenización rechazada')
    expect(services.createCardTransaction).not.toHaveBeenCalled()
    expect(getCheckout().isSubmitting).toBe(false)
  })

  it('recovers the transaction state after a create request error', async () => {
    renderCheckout()
    fillValidPayment()
    await act(async () => getCheckout().handlePaymentSubmit(event()))
    services.createCardTransaction.mockRejectedValue(new Error('Respuesta perdida'))
    services.getTransaction.mockRejectedValue(new Error('API no disponible'))

    await act(async () => getCheckout().handleConfirmPayment())

    expect(getCheckout().step).toBe('status')
    expect(getCheckout().recoveryError).toBe('Respuesta perdida')
    expect(getCheckout().isFinal).toBe(false)
    expect(getCheckout().isPending).toBe(false)
    expect(services.getTransaction).toHaveBeenCalledTimes(1)
  })

  it('does not confirm a checkout without a quote or available acceptance', async () => {
    acceptanceHook.acceptance = null
    renderCheckout()
    act(() => {
      getCheckout().setAcceptedTerms(true)
      getCheckout().setAcceptedPersonalData(true)
    })
    acceptanceHook.acceptance = null
    await act(async () => getCheckout().handleConfirmPayment())
    expect(getCheckout().formError).toBe(
      'Debes aceptar ambos documentos para continuar.',
    )
    expect(services.tokenizeCard).not.toHaveBeenCalled()

    await act(async () => getCheckout().handlePaymentSubmit(event()))
    expect(getCheckout().formError).toContain('No están disponibles')

    acceptanceHook.acceptance = acceptance
    act(() => getCheckout().setFormError(null))
    await act(async () => getCheckout().handleConfirmPayment())
    expect(getCheckout().formError).toBe(
      'No está disponible la cotización actual de la compra.',
    )
  })

  it('initializes checkout when crypto.randomUUID is unavailable', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window.crypto, 'randomUUID')
    Object.defineProperty(window.crypto, 'randomUUID', {
      configurable: true,
      value: undefined,
    })

    try {
      renderCheckout()
      expect(screen.getByTestId('checkout-state')).toHaveTextContent('identification')
    } finally {
      if (descriptor) {
        Object.defineProperty(window.crypto, 'randomUUID', descriptor)
      } else {
        Reflect.deleteProperty(window.crypto, 'randomUUID')
      }
    }
  })

  it('recovers a saved transaction and retries after a recovery failure', async () => {
    store.dispatch(
      saveCheckoutRecovery({
        transactionId: 'transaction-1',
        idempotencyKey: 'key-1',
      }),
    )
    services.getTransaction
      .mockRejectedValueOnce(new Error('Estado no disponible'))
      .mockResolvedValueOnce({ ...transaction, status: 'APPROVED' })
    renderCheckout()

    await waitFor(() => {
      expect(getCheckout().recoveryError).toBe('Estado no disponible')
    })
    expect(getCheckout().step).toBe('status')

    act(() => getCheckout().retryRecovery())
    await waitFor(() => {
      expect(getCheckout().transaction?.status).toBe('APPROVED')
    })
    expect(onApproved).toHaveBeenCalledTimes(1)
    expect(store.getState().checkoutRecovery).toBeNull()
    expect(window.localStorage.getItem('nube-market-checkout-recovery')).toBeNull()
  })

  it('clears saved recovery after presenting a final declined transaction', async () => {
    store.dispatch(
      saveCheckoutRecovery({
        transactionId: 'transaction-1',
        idempotencyKey: 'key-1',
      }),
    )
    services.getTransaction.mockResolvedValue({
      ...transaction,
      status: 'DECLINED',
      statusMessage: 'La firma es inválida',
    })
    renderCheckout()

    await waitFor(() => {
      expect(getCheckout().transaction?.status).toBe('DECLINED')
    })

    expect(getCheckout().isFinal).toBe(true)
    expect(store.getState().checkoutRecovery).toBeNull()
    expect(window.localStorage.getItem('nube-market-checkout-recovery')).toBeNull()
  })
})
