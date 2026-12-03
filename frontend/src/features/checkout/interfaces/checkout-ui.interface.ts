import type { FormEvent } from 'react'
import type {
  CartItem,
  CheckoutQuote,
  DeliveryInfo,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'
import type { CardBrand } from '../utils/cardValidation'

export type CheckoutStep =
  | 'identification'
  | 'delivery'
  | 'payment'
  | 'summary'
  | 'status'

export type PaymentProgress = 'processing' | 'validating' | null

export interface CheckoutDialogProps {
  items: CartItem[]
  onClose: () => void
  onPaymentApproved: () => void
}

export interface CartDialogProps {
  items: CartItem[]
  onClose: () => void
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
  onCheckout: () => void
}

export interface DeliveryForm extends DeliveryInfo {
  customerEmail: string
}

export interface PaymentForm {
  cardHolder: string
  cardNumber: string
  expirationMonth: string
  expirationYear: string
  cvc: string
  installments: string
}

export interface IdentificationStepProps {
  delivery: DeliveryForm
  onChange: <Key extends keyof DeliveryForm>(
    key: Key,
    value: DeliveryForm[Key],
  ) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export interface DeliveryStepProps extends IdentificationStepProps {
  onBack: () => void
}

export interface PaymentStepProps {
  acceptance: WompiAcceptance | null
  acceptanceError: string | null
  isLoadingAcceptance: boolean
  isLoadingQuote: boolean
  cardBrand: CardBrand
  form: PaymentForm
  formError: string | null
  acceptedTerms: boolean
  acceptedPersonalData: boolean
  onChange: <Key extends keyof PaymentForm>(
    key: Key,
    value: PaymentForm[Key],
  ) => void
  onAcceptedTermsChange: (accepted: boolean) => void
  onAcceptedPersonalDataChange: (accepted: boolean) => void
  onReloadAcceptance: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void | Promise<void>
  onBack: () => void
}

export interface SummaryStepProps {
  quote: CheckoutQuote | null
  isLoadingQuote: boolean
  delivery: DeliveryForm
  form: PaymentForm
  cardBrand: CardBrand
  formError: string | null
  isSubmitting: boolean
  onBack: () => void
  onConfirm: () => void
}

export interface TransactionStatusPanelProps {
  transaction: Transaction
  error: string | null
  isFinal: boolean
  onRetryStatus: () => void
  onClose: () => void
}
