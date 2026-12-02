import type { ApiResponse } from '../../../shared/api/api-response'
import type { Transaction, WompiAcceptance } from '../types/checkout.types'

export type AcceptanceResponse = ApiResponse<WompiAcceptance>
export type CreateTransactionResponse = ApiResponse<Transaction>
export type GetTransactionResponse = ApiResponse<Transaction>
