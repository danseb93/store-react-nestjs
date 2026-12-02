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
  addressLine: string
  city: string
  department: string
  postalCode: string
  deliveryInstructions: string
}

export type TransactionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR'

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
  currency: string
  status: TransactionStatus
  statusMessage: string | null
  createdAt: string
  redirectUrl: string | null
}

export interface CreateTransactionPayload {
  idempotencyKey: string
  items: Array<{ productId: string; quantity: number }>
  shippingAddress: DeliveryInfo
  customerEmail: string
  cardToken: string
  installments: number
  acceptanceToken: string
  acceptPersonalAuth: string
  acceptedTerms: true
  acceptedPersonalData: true
}
