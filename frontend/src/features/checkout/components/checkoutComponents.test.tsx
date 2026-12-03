import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { jest } from '@jest/globals'
import type { FormEvent } from 'react'
import type { DeliveryForm, PaymentForm } from '../interfaces/checkout-ui.interface'
import type { CheckoutQuote, Transaction, WompiAcceptance } from '../types/checkout.types'

const checkoutState: Record<string, unknown> = {}
await jest.unstable_mockModule('../hooks/useCheckout', () => ({
  useCheckout: () => checkoutState,
}))

const { CartDialog } = await import('./CartDialog')
const { CheckoutDialog } = await import('./CheckoutDialog')
const { CheckoutSteps } = await import('./CheckoutSteps')
const { DeliveryStep } = await import('./DeliveryStep')
const { IdentificationStep } = await import('./IdentificationStep')
const { PaymentStep } = await import('./PaymentStep')
const { SummaryStep } = await import('./SummaryStep')

const product = {
  id: 'mug',
  name: 'Ceramic mug',
  description: 'Handmade',
  quantity: 3,
  price: 25000,
  images: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}
const cartItems = [{ product, quantity: 2 }]
const delivery: DeliveryForm = {
  country: 'CO',
  recipientName: 'Ada Buyer',
  customerEmail: 'ada@example.test',
  phone: '573001112233',
  legalIdType: 'CC',
  legalId: '123456789',
  department: 'Cundinamarca',
  city: 'Bogota',
  postalCode: '110111',
  addressLine: 'Calle 1 # 2-3',
  deliveryInstructions: 'Apt 5',
}
const form: PaymentForm = {
  cardHolder: 'Ada Buyer',
  cardNumber: '4111111111111111',
  expirationMonth: '12',
  expirationYear: '30',
  cvc: '123',
  installments: '1',
}
const acceptance: WompiAcceptance = {
  acceptanceToken: 'acceptance-token',
  acceptanceUrl: 'https://example.test/terms',
  personalDataAuthToken: 'data-token',
  personalDataAuthUrl: 'https://example.test/privacy',
}
const quote: CheckoutQuote = {
  items: [{
    productId: 'mug',
    productName: 'Ceramic mug',
    quantity: 2,
    unitPriceInCents: 2500000,
    lineTotalInCents: 5000000,
  }],
  subtotalInCents: 5000000,
  taxRate: 0.19,
  taxInCents: 950000,
  deliveryFeeInCents: 200000,
  amountInCents: 6150000,
  currency: 'COP',
}
const transaction: Transaction = {
  id: 'txn-1',
  reference: 'store-txn-1',
  amountInCents: quote.amountInCents,
  subtotalInCents: quote.subtotalInCents,
  taxRate: quote.taxRate,
  taxInCents: quote.taxInCents,
  deliveryFeeInCents: quote.deliveryFeeInCents,
  currency: 'COP',
  status: 'PENDING',
  statusMessage: null,
  createdAt: '2026-12-01T12:00:00.000Z',
  redirectUrl: null,
}

function setCheckout(overrides: Record<string, unknown> = {}) {
  Object.assign(checkoutState, {
    step: 'identification',
    delivery,
    updateDelivery: jest.fn(),
    handleIdentificationSubmit: jest.fn(),
    handleDeliverySubmit: jest.fn(),
    acceptance,
    acceptanceError: null,
    isLoadingAcceptance: false,
    isLoadingQuote: false,
    cardBrand: 'visa',
    form,
    formError: null,
    acceptedTerms: false,
    acceptedPersonalData: false,
    updatePayment: jest.fn(),
    setAcceptedTerms: jest.fn(),
    setAcceptedPersonalData: jest.fn(),
    reloadAcceptance: jest.fn(),
    handlePaymentSubmit: jest.fn(),
    setStep: jest.fn(),
    quote,
    isSubmitting: false,
    paymentProgress: null,
    handleConfirmPayment: jest.fn(),
    transaction: null,
    pollError: null,
    isFinal: false,
    retryPolling: jest.fn(),
    finishCheckout: jest.fn(),
    isRecovering: false,
    isPending: false,
    recoveryError: null,
    retryRecovery: jest.fn(),
    restartCheckout: jest.fn(),
    ...overrides,
  })
}

describe('checkout UI components', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    setCheckout()
  })

  it('renders cart totals, quantity changes, empty state, and checkout action', () => {
    const onClose = jest.fn()
    const onUpdateQuantity = jest.fn()
    const onRemove = jest.fn()
    const onCheckout = jest.fn()
    const { rerender } = render(
      <CartDialog
        items={cartItems}
        onClose={onClose}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={onRemove}
        onCheckout={onCheckout}
      />,
    )
    expect(screen.getByText('Ceramic mug')).toBeInTheDocument()
    expect(screen.queryByText('El total final se calcula en el servidor antes del cobro.')).toBeNull()
    expect(screen.getByText('Total estimado')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Quitar una unidad de Ceramic mug' }))
    expect(onUpdateQuantity).toHaveBeenCalledWith('mug', 1)
    fireEvent.click(screen.getByRole('button', { name: 'Agregar una unidad de Ceramic mug' }))
    expect(onUpdateQuantity).toHaveBeenCalledWith('mug', 3)
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Ceramic mug del carrito' }))
    expect(onRemove).toHaveBeenCalledWith('mug')
    fireEvent.click(screen.getByRole('button', { name: 'Continuar al pago' }))
    expect(onCheckout).toHaveBeenCalledTimes(1)

    rerender(
      <CartDialog
        items={[]}
        onClose={onClose}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={onRemove}
        onCheckout={onCheckout}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Volver al catálogo' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes cart with Escape and restores page scrolling on unmount', () => {
    const onClose = jest.fn()
    const { unmount } = render(
      <CartDialog items={[]} onClose={onClose} onUpdateQuantity={jest.fn()} onRemove={jest.fn()} onCheckout={jest.fn()} />,
    )
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
    unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('renders identification fields and forwards edits and submit', () => {
    const onChange = jest.fn()
    const onSubmit = jest.fn()
    render(<IdentificationStep delivery={delivery} onChange={onChange} onSubmit={onSubmit} />)
    expect(screen.getByLabelText(/Teléfono/)).toHaveAttribute('name', 'phone')
    expect(screen.getByLabelText(/Teléfono/)).toHaveAttribute('type', 'tel')
    expect(screen.getByLabelText('Número de documento')).toHaveAttribute('name', 'legalId')
    expect(screen.getByLabelText('Número de documento')).toHaveAttribute('type', 'text')
    expect(screen.queryByDisplayValue('Colombia')).toBeNull()
    fireEvent.change(screen.getByLabelText('Nombre de quien recibe'), {
      target: { value: 'New recipient' },
    })
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'new@example.test' },
    })
    fireEvent.change(screen.getByLabelText(/Teléfono/), {
      target: { value: '573001234567' },
    })
    fireEvent.change(screen.getByLabelText('Tipo de documento'), {
      target: { value: 'NIT' },
    })
    fireEvent.change(screen.getByLabelText('Número de documento'), {
      target: { value: '900123456' },
    })
    expect(onChange).toHaveBeenCalledWith('recipientName', 'New recipient')
    expect(onChange).toHaveBeenCalledWith('customerEmail', 'new@example.test')
    expect(onChange).toHaveBeenCalledWith('phone', '573001234567')
    expect(onChange).toHaveBeenCalledWith('legalIdType', 'NIT')
    expect(onChange).toHaveBeenCalledWith('legalId', '900123456')
    fireEvent.submit(screen.getByRole('button', { name: 'Continuar a la entrega' }).closest('form')!)
    expect(onSubmit).toHaveBeenCalled()
  })

  it('renders delivery fields separately and supports returning to identification', () => {
    const onChange = jest.fn()
    const onSubmit = jest.fn()
    const onBack = jest.fn()
    render(<DeliveryStep delivery={delivery} onChange={onChange} onSubmit={onSubmit} onBack={onBack} />)
    expect(screen.getByDisplayValue('Colombia')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Departamento')).toHaveValue('Cundinamarca')
    expect(screen.getByLabelText('Dirección')).toHaveValue('Calle 1 # 2-3')
    expect(screen.getByLabelText('Indicaciones adicionales (opcional)')).toHaveValue('Apt 5')
    expect(screen.queryByLabelText('Número de documento')).toBeNull()
    fireEvent.change(screen.getByLabelText('Departamento'), {
      target: { value: 'Antioquia' },
    })
    expect(onChange).toHaveBeenCalledWith('department', 'Antioquia')
    fireEvent.click(screen.getByRole('button', { name: 'Volver a identificación' }))
    expect(onBack).toHaveBeenCalledTimes(1)
    fireEvent.submit(screen.getByRole('button', { name: 'Continuar al pago' }).closest('form')!)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('shows acceptance loading and error states before rendering payment fields', () => {
    const callbacks = {
      onChange: jest.fn<(key: keyof PaymentForm, value: string) => void>(),
      onAcceptedTermsChange: jest.fn(),
      onAcceptedPersonalDataChange: jest.fn(),
      onReloadAcceptance: jest.fn(),
      onSubmit: jest.fn<(event: FormEvent<HTMLFormElement>) => void>(),
      onBack: jest.fn(),
    }
    const base = {
      acceptance,
      acceptanceError: null,
      isLoadingAcceptance: false,
      isLoadingQuote: false,
      cardBrand: 'visa' as const,
      form,
      formError: null,
      acceptedTerms: false,
      acceptedPersonalData: false,
      ...callbacks,
    }
    const { rerender } = render(<PaymentStep {...base} />)
    fireEvent.change(screen.getByPlaceholderText('0000 0000 0000 0000'), {
      target: { value: '4111 1111 1111 1112' },
    })
    fireEvent.change(screen.getByPlaceholderText('0000 0000 0000 0000'), {
      target: { value: '41111111111111123456' },
    })
    expect(callbacks.onChange).toHaveBeenLastCalledWith('cardNumber', '4111111111111112')
    fireEvent.change(screen.getByLabelText('Mes'), { target: { value: '1x2' } })
    fireEvent.change(screen.getByLabelText('Cuotas'), { target: { value: '3' } })
    fireEvent.click(screen.getByLabelText(/Acepto los/))
    expect(callbacks.onChange).toHaveBeenCalledWith('cardNumber', '4111111111111112')
    expect(callbacks.onChange).toHaveBeenCalledWith('expirationMonth', '12')
    expect(callbacks.onChange).toHaveBeenCalledWith('installments', '3')
    fireEvent.change(screen.getByLabelText('Nombre en la tarjeta'), {
      target: { value: 'Ada Buyer 2!' },
    })
    expect(callbacks.onChange).toHaveBeenCalledWith('cardHolder', 'Ada Buyer ')
    expect(screen.queryByText('Usa una tarjeta de prueba válida para el entorno sandbox de Wompi.')).toBeNull()
    expect(callbacks.onAcceptedTermsChange).toHaveBeenCalledWith(true)
    fireEvent.click(screen.getByLabelText(/Autorizo el tratamiento/))
    expect(callbacks.onAcceptedPersonalDataChange).toHaveBeenCalledWith(true)
    fireEvent.submit(screen.getByRole('button', { name: 'Continuar al resumen' }).closest('form')!)
    expect(callbacks.onSubmit).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Volver a entrega' }))
    expect(callbacks.onBack).toHaveBeenCalled()

    rerender(<PaymentStep {...base} acceptance={null} isLoadingAcceptance />)
    expect(screen.getByText('Cargando los documentos de aceptación…')).toBeInTheDocument()
    rerender(<PaymentStep {...base} acceptanceError="Consent API offline" />)
    fireEvent.click(screen.getByRole('button', { name: 'Volver a cargar' }))
    expect(callbacks.onReloadAcceptance).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alert')).toHaveTextContent('Consent API offline')

    rerender(<PaymentStep {...base} cardBrand="mastercard" isLoadingQuote />)
    expect(screen.getByLabelText('Mastercard')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Calculando total…' })).toBeDisabled()
    rerender(<PaymentStep {...base} cardBrand="other" formError="Invalid payment details" />)
    expect(screen.getByText('Otra tarjeta')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid payment details')
    rerender(<PaymentStep {...base} cardBrand={null} />)
    expect(screen.getByText('Visa · Mastercard')).toBeInTheDocument()
  })

  it('shows quote summary, disabled states, and navigation callbacks', () => {
    const onBack = jest.fn()
    const onConfirm = jest.fn()
    const props = {
      quote,
      isLoadingQuote: false,
      delivery,
      form,
      cardBrand: 'mastercard' as const,
      formError: 'Check the address',
      isSubmitting: false,
      onBack,
      onConfirm,
    }
    const { rerender } = render(<SummaryStep {...props} />)
    expect(
      screen.getByText((_, element) =>
        element?.tagName === 'ADDRESS' && element.textContent?.includes('123456789') === true,
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Ceramic mug')).toBeInTheDocument()
    expect(screen.queryByText('El servidor valida este importe antes de enviar el pago a Wompi.')).toBeNull()
    expect(screen.queryByText(/Los datos de la tarjeta se tokenizan/)).toBeNull()
    expect(screen.getByText('Check the address')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y pagar/ }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Volver al pago' }))
    expect(onBack).toHaveBeenCalledTimes(1)

    rerender(<SummaryStep {...props} quote={null} isLoadingQuote isSubmitting={false} />)
    expect(screen.getByRole('status')).toHaveTextContent('Calculando el total exacto')
    expect(screen.getByRole('button', { name: 'Total no disponible' })).toBeDisabled()
  })

  it('marks completed checkout steps and renders delivery, payment, summary, and status flows', async () => {
    const onClose = jest.fn()
    const props = { items: cartItems, onClose, onPaymentApproved: jest.fn() }
    const { rerender, container } = render(<CheckoutSteps step="summary" />)
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Resumen')
    expect(screen.getAllByRole('listitem')).toHaveLength(5)

    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByRole('heading', { name: 'Datos de identificación' })).toBeInTheDocument()
    setCheckout({ step: 'delivery' })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByRole('heading', { name: 'Información de entrega' })).toBeInTheDocument()
    fireEvent.click(container.firstChild!)
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar compra' }))
    expect(onClose).toHaveBeenCalledTimes(2)
    fireEvent.click(screen.getByRole('button', { name: 'Volver a identificación' }))
    expect(checkoutState.setStep).toHaveBeenCalledWith('identification')

    setCheckout({ step: 'payment' })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByRole('heading', { name: 'Datos de pago' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Volver a entrega' }))
    expect(checkoutState.setStep).toHaveBeenCalledWith('delivery')

    setCheckout({ step: 'summary' })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByRole('heading', { name: 'Revisa tu compra' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y pagar/ }))
    expect(checkoutState.handleConfirmPayment).toHaveBeenCalled()

    setCheckout({ step: 'status', transaction, isFinal: false, isPending: true })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByText('Estamos validando la información de tu pago.')).toBeInTheDocument()
    expect(screen.queryByText(/Wompi está procesando la transacción/)).toBeNull()
    expect(screen.getByText('Validando su pago')).toBeInTheDocument()
    expect(screen.queryByText(/No vuelvas a enviar/)).toBeNull()
    fireEvent.click(container.firstChild!)
    expect(onClose).toHaveBeenCalledTimes(2)

    setCheckout({
      step: 'status',
      transaction: { ...transaction, status: 'APPROVED', statusMessage: 'Approved' },
      isFinal: true,
      isPending: false,
    })
    rerender(<CheckoutDialog {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Volver al catálogo' }))
    expect(checkoutState.finishCheckout).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledTimes(3)

    setCheckout({ step: 'status', transaction: null, isRecovering: false, recoveryError: 'Request failed' })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByText('Request failed')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Consultar nuevamente' }))
    expect(checkoutState.retryRecovery).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Volver al checkout' }))
    expect(checkoutState.restartCheckout).toHaveBeenCalled()

    setCheckout({ step: 'status', transaction: null, isRecovering: true })
    rerender(<CheckoutDialog {...props} />)
    await waitFor(() =>
      expect(screen.getByText(/Consultando el estado de la transacción/)).toBeInTheDocument(),
    )
    expect(screen.queryByRole('button', { name: 'Consultar nuevamente' })).toBeNull()
  })

  it('shows processing and validation messages during payment submission', () => {
    const onClose = jest.fn()
    const props = { items: cartItems, onClose, onPaymentApproved: jest.fn() }
    setCheckout({
      step: 'status',
      isSubmitting: true,
      paymentProgress: 'processing',
    })
    const { rerender } = render(<CheckoutDialog {...props} />)
    expect(screen.getByRole('status')).toHaveTextContent('Procesando pago')

    setCheckout({ step: 'status', isSubmitting: true, paymentProgress: 'validating' })
    rerender(<CheckoutDialog {...props} />)
    expect(screen.getByRole('status')).toHaveTextContent('Validando su pago')
  })
})
