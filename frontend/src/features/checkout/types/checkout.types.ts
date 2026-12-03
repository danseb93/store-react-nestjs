import type { Product } from '../../products/types/product.types'

export interface CartItem {
  product: Product
  quantity: number
}

export interface CardDetails extends Record<string, string> {
  number: string
  cvc: string
  exp_month: string
  exp_year: string
  card_holder: string
}

export interface DeliveryInfo {
  country: 'CO'
  recipientName: string
  phone: string
  legalId: string
  legalIdType: LegalIdType
  addressLine: string
  city: string
  department: string
  postalCode: string
  deliveryInstructions: string
}

export type LegalIdType = 'CC' | 'CE' | 'NIT' | 'TI' | 'PP'

export interface CustomerData {
  phoneNumber: string
  fullName: string
  legalId: string
  legalIdType: LegalIdType
}

export type TransactionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR'
  | 'PROCESSING'
  | 'EXPIRED'

export interface WompiAcceptance {
  acceptanceToken: string
  acceptanceUrl: string
  personalDataAuthToken: string
  personalDataAuthUrl: string
  publicKey: string
}

export interface Transaction {
  id: string
  reference: string
  amountInCents: number
  subtotalInCents: number
  taxRate: number
  taxInCents: number
  deliveryFeeInCents: number
  currency: string
  status: TransactionStatus
  statusMessage: string | null
  createdAt: string
  redirectUrl: string | null
}

export interface CheckoutQuoteItem {
  productId: string
  productName: string
  quantity: number
  unitPriceInCents: number
  lineTotalInCents: number
}

export interface CheckoutQuote {
  items: CheckoutQuoteItem[]
  subtotalInCents: number
  taxRate: number
  taxInCents: number
  deliveryFeeInCents: number
  amountInCents: number
  currency: 'COP'
}

export interface CreateTransactionPayload {
  idempotencyKey: string
  expectedAmountInCents: number
  items: Array<{ productId: string; quantity: number }>
  shippingAddress: Omit<DeliveryInfo, 'legalId' | 'legalIdType'>
  customerEmail: string
  cardToken: string
  installments: number
  acceptanceToken: string
  acceptPersonalAuth: string
  acceptedTerms: true
  acceptedPersonalData: true
  customerData: CustomerData
}
