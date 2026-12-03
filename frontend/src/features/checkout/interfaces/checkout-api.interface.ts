import type { ApiResponse } from '../../../shared/api/api-response'
import type {
  CheckoutQuote,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'
import type { CustomerProfile } from '../types/checkout.types'

export type AcceptanceResponse = ApiResponse<WompiAcceptance>
export type CreateTransactionResponse = ApiResponse<Transaction>
export type GetTransactionResponse = ApiResponse<Transaction>
export type CheckoutQuoteResponse = ApiResponse<CheckoutQuote>
export type UserResponse = ApiResponse<CustomerProfile>
