import { apiGet } from '../../../shared/api/api-client'
import type {
  ProductDetailsResponse,
  ProductListResponse,
} from '../interfaces/product-api.interface'
import type { Product, ProductFilters, ProductPage } from '../types/product.types'

export async function getProducts(
  page: number,
  limit: number,
  filters: ProductFilters,
  signal: AbortSignal,
): Promise<ProductPage> {
  const response = await apiGet<ProductListResponse>(
    '/products',
    { page, limit, ...filters },
    signal,
  )

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error('La respuesta del catálogo no tiene el formato esperado.')
  }

  return {
    products: response.data,
    ...response.pagination,
  }
}

export async function getProduct(
  id: string,
  signal: AbortSignal,
): Promise<Product> {
  const response = await apiGet<ProductDetailsResponse>(
    `/products/${encodeURIComponent(id)}`,
    {},
    signal,
  )

  if (!response.success || !response.data) {
    throw new Error('No fue posible cargar el producto.')
  }

  return response.data
}
