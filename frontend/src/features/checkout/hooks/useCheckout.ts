import { useEffect, useState, type FormEvent } from 'react'
import {
  createCardTransaction,
  getCheckoutQuote,
  getTransaction,
  tokenizeCard,
} from '../services/checkout.service'
import { getCardBrand, isValidCardNumber, isValidExpiry } from '../utils/cardValidation'
import type {
  CardDetails,
  CartItem,
  CheckoutQuote,
  Transaction,
} from '../types/checkout.types'
import type {
  CheckoutStep,
  DeliveryForm,
  PaymentForm,
} from '../interfaces/checkout-ui.interface'
import { useCheckoutAcceptance } from './useCheckoutAcceptance'
import { useCheckoutPolling } from './useCheckoutPolling'
import { getCheckoutErrorMessage } from '../utils/checkoutErrors'

export const EMPTY_DELIVERY: DeliveryForm = {
  country: 'CO',
  recipientName: '',
  customerEmail: '',
  phone: '',
  addressLine: '',
  city: '',
  department: '',
  postalCode: '',
  deliveryInstructions: '',
}

export const EMPTY_PAYMENT: PaymentForm = {
  cardHolder: '',
  cardNumber: '',
  expirationMonth: '',
  expirationYear: '',
  cvc: '',
  installments: '1',
}

export const FINAL_STATUSES = new Set<Transaction['status']>([
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
  'EXPIRED',
])

export function useCheckout(
  items: CartItem[],
  onClose: () => void,
  onPaymentApproved: () => void,
) {
  const [step, setStep] = useState<CheckoutStep>('delivery')
  const [delivery, setDelivery] = useState<DeliveryForm>(EMPTY_DELIVERY)
  const [form, setForm] = useState<PaymentForm>(EMPTY_PAYMENT)
  const acceptanceState = useCheckoutAcceptance()
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPersonalData, setAcceptedPersonalData] = useState(false)
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [idempotencyKey] = useState(() => window.crypto.randomUUID())
  const polling = useCheckoutPolling(transaction, setTransaction, onPaymentApproved)
  const acceptance = acceptanceState.acceptance

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting && !transaction) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isSubmitting, onClose, transaction])

  function updateDelivery<Key extends keyof DeliveryForm>(key: Key, value: DeliveryForm[Key]) {
    setDelivery((current) => ({ ...current, [key]: value }))
  }

  function updatePayment<Key extends keyof PaymentForm>(key: Key, value: PaymentForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleDeliverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setStep('payment')
  }

  async function handlePaymentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    if (!acceptance) return setFormError('No están disponibles los datos de aceptación de Wompi.')
    if (!acceptedTerms || !acceptedPersonalData) return setFormError('Debes aceptar ambos documentos para continuar.')
    if (!isValidCardNumber(form.cardNumber)) return setFormError('Ingresa un número de tarjeta válido.')
    if (!isValidExpiry(form.expirationMonth, form.expirationYear)) return setFormError('La fecha de vencimiento no es válida o ya expiró.')
    if (!/^\d{3,4}$/.test(form.cvc)) return setFormError('Ingresa un código de seguridad válido.')
    setIsLoadingQuote(true)
    try {
      const currentQuote = await getCheckoutQuote(
        items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      )
      setQuote(currentQuote)
      setStep('summary')
    } catch (error: unknown) {
      setFormError(getCheckoutErrorMessage(error))
    } finally {
      setIsLoadingQuote(false)
    }
  }

  async function handleConfirmPayment() {
    if (!acceptance || !acceptedTerms || !acceptedPersonalData) {
      setFormError('Debes aceptar ambos documentos para continuar.')
      return
    }
    if (!quote) {
      setFormError('No está disponible la cotización actual de la compra.')
      return
    }
    setFormError(null)
    setIsSubmitting(true)
    const card: CardDetails = {
      number: form.cardNumber,
      cvc: form.cvc,
      exp_month: form.expirationMonth,
      exp_year: form.expirationYear,
      card_holder: form.cardHolder.trim(),
    }
    let transactionRequestStarted = false
    try {
      const cardToken = await tokenizeCard(card)
      setForm(EMPTY_PAYMENT)
      transactionRequestStarted = true
      const created = await createCardTransaction({
        idempotencyKey,
        expectedAmountInCents: quote.amountInCents,
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        shippingAddress: {
          country: delivery.country,
          recipientName: delivery.recipientName.trim(),
          phone: delivery.phone.trim(),
          addressLine: delivery.addressLine.trim(),
          city: delivery.city.trim(),
          department: delivery.department.trim(),
          postalCode: delivery.postalCode.trim(),
          deliveryInstructions: delivery.deliveryInstructions.trim(),
        },
        customerEmail: delivery.customerEmail.trim(),
        cardToken,
        installments: Number(form.installments),
        acceptanceToken: acceptance.acceptanceToken,
        acceptPersonalAuth: acceptance.personalDataAuthToken,
        acceptedTerms: true,
        acceptedPersonalData: true,
      })
      setTransaction(created)
      setStep('status')
      if (created.status === 'APPROVED') onPaymentApproved()
    } catch (error: unknown) {
      if (transactionRequestStarted) {
        try {
          const recovered = await getTransaction(
            idempotencyKey,
            new AbortController().signal,
          )
          setTransaction(recovered)
          setStep('status')
        } catch {
          setFormError(getCheckoutErrorMessage(error))
          setStep('payment')
        }
      } else {
        setFormError(getCheckoutErrorMessage(error))
        setStep('payment')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const isPending =
    transaction?.status === 'PENDING' || transaction?.status === 'PROCESSING'
  const isFinal = transaction ? FINAL_STATUSES.has(transaction.status) : false

  return {
    step, setStep, delivery, form, acceptance,
    isLoadingAcceptance: acceptanceState.isLoading,
    acceptanceError: acceptanceState.error,
    acceptedTerms, setAcceptedTerms,
    acceptedPersonalData, setAcceptedPersonalData, transaction, isSubmitting,
    formError, setFormError,
    pollError: polling.error,
    retryPolling: polling.retry,
    quote, isLoadingQuote, isPending, isFinal, cardBrand: getCardBrand(form.cardNumber),
    updateDelivery, updatePayment, handleDeliverySubmit, handlePaymentSubmit,
    handleConfirmPayment, reloadAcceptance: acceptanceState.reload,
  }
}
