import type { PaginatedApiResponse, ApiResponse } from '../../../shared/api/api-response'
import type { Product } from '../types/product.types'

export type ProductListResponse = PaginatedApiResponse<Product[]>
export type ProductDetailsResponse = ApiResponse<Product>
