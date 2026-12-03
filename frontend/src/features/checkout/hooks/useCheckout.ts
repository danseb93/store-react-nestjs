import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  createCardTransaction,
  getCheckoutQuote,
  getTransaction,
  saveCheckoutUser,
  tokenizeCard,
} from '../services/checkout.service'
import {
  getCardBrand,
  isValidCardHolder,
  isValidCardNumber,
  isValidExpiry,
} from '../utils/cardValidation'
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
import {
  clearCheckoutRecovery,
  saveCheckoutRecovery,
} from '../../../shared/store/checkoutRecoverySlice'
import { useAppDispatch, useAppSelector } from '../../../shared/store/hooks'

export const EMPTY_DELIVERY: DeliveryForm = {
  country: 'CO',
  recipientName: '',
  customerEmail: '',
  phone: '',
  legalId: '',
  legalIdType: 'CC',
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
  const dispatch = useAppDispatch()
  const recovery = useAppSelector((state) => state.checkoutRecovery)
  const recoveryTransactionId = recovery?.transactionId
  const recoveryIdempotencyKey = recovery?.idempotencyKey
  const [step, setStep] = useState<CheckoutStep>(
    recovery ? 'status' : 'identification',
  )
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
  const [recoveryError, setRecoveryError] = useState<string | null>(null)
  const [isRecovering, setIsRecovering] = useState(Boolean(recovery))
  const [recoveryAttempt, setRecoveryAttempt] = useState(0)
  const recoveryKeyAtMount = useRef(recovery?.idempotencyKey ?? null)
  const [idempotencyKey, setIdempotencyKey] = useState(
    () => recovery?.idempotencyKey ?? window.crypto.randomUUID(),
  )
  const polling = useCheckoutPolling(transaction, setTransaction, onPaymentApproved)
  const acceptance = acceptanceState.acceptance

  useEffect(() => {
    if (transaction && FINAL_STATUSES.has(transaction.status)) {
      dispatch(clearCheckoutRecovery())
    }
  }, [dispatch, transaction])

  useEffect(() => {
    if (
      !recoveryTransactionId ||
      !recoveryIdempotencyKey ||
      (recoveryIdempotencyKey !== recoveryKeyAtMount.current &&
        recoveryAttempt === 0)
    ) return

    const controller = new AbortController()
    setStep('status')
    setIsRecovering(true)
    setRecoveryError(null)
    getTransaction(recoveryTransactionId, controller.signal)
      .then((recovered) => {
        if (controller.signal.aborted) return
        setTransaction(recovered)
        setIsRecovering(false)
        setRecoveryError(null)
        if (recovered.status === 'APPROVED') onPaymentApproved()
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setRecoveryError(getCheckoutErrorMessage(error))
        setIsRecovering(false)
      })

    return () => controller.abort()
  }, [
    recoveryTransactionId,
    recoveryIdempotencyKey,
    recoveryAttempt,
    onPaymentApproved,
  ])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !isSubmitting &&
        !isRecovering &&
        !transaction
      ) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isSubmitting, isRecovering, onClose, transaction])

  function updateDelivery<Key extends keyof DeliveryForm>(key: Key, value: DeliveryForm[Key]) {
    setDelivery((current) => ({ ...current, [key]: value }))
  }

  function updatePayment<Key extends keyof PaymentForm>(key: Key, value: PaymentForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleIdentificationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setStep('delivery')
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
    if (!isValidCardHolder(form.cardHolder)) return setFormError('El nombre de la tarjeta es incorrecto.')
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
    if (!isValidCardHolder(form.cardHolder)) {
      setFormError('El nombre de la tarjeta es incorrecto.')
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
      const userId = await saveCheckoutUser({
        fullName: delivery.recipientName.trim(),
        email: delivery.customerEmail.trim(),
        phoneNumber: delivery.phone.trim(),
        legalId: delivery.legalId.trim(),
        legalIdType: delivery.legalIdType,
      })
      const cardToken = await tokenizeCard(card)
      setForm(EMPTY_PAYMENT)
      transactionRequestStarted = true
      dispatch(
        saveCheckoutRecovery({
          transactionId: idempotencyKey,
          idempotencyKey,
        }),
      )
      const created = await createCardTransaction({
        idempotencyKey,
        userId,
        expectedAmountInCents: quote.amountInCents,
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        shippingAddress: {
          country: delivery.country,
          addressLine: delivery.addressLine.trim(),
          city: delivery.city.trim(),
          department: delivery.department.trim(),
          postalCode: delivery.postalCode.trim(),
          deliveryInstructions: delivery.deliveryInstructions.trim(),
        },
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
          if (recovered.status === 'APPROVED') onPaymentApproved()
        } catch {
          setRecoveryError(getCheckoutErrorMessage(error))
          setIsRecovering(false)
          setStep('status')
        }
      } else {
        setFormError(getCheckoutErrorMessage(error))
        setStep('payment')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function retryRecovery() {
    if (!recovery) return
    setIsRecovering(true)
    setRecoveryAttempt((attempt) => attempt + 1)
  }

  function restartCheckout() {
    setTransaction(null)
    setRecoveryError(null)
    setIsRecovering(false)
    setIdempotencyKey(recovery?.idempotencyKey ?? idempotencyKey)
    setStep('identification')
  }

  function finishCheckout() {
    dispatch(clearCheckoutRecovery())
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
    recoveryError, isRecovering, retryRecovery, restartCheckout,
    finishCheckout,
    quote, isLoadingQuote, isPending, isFinal, cardBrand: getCardBrand(form.cardNumber),
    updateDelivery, updatePayment, handleIdentificationSubmit, handleDeliverySubmit, handlePaymentSubmit,
    handleConfirmPayment, reloadAcceptance: acceptanceState.reload,
  }
}
