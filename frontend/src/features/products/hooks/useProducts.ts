import { useEffect, useState } from 'react'
import { getProducts } from '../services/products.service'
import type { ProductFilters, ProductPage } from '../types/product.types'

interface ProductsState {
  requestKey: string
  data: ProductPage | null
  error: string | null
}

export function useProducts(
  page: number,
  limit: number,
  filters: ProductFilters,
  refreshKey: number,
) {
  const { name, minPrice, maxPrice } = filters
  const requestKey = JSON.stringify([page, limit, name, minPrice, maxPrice, refreshKey])
  const [state, setState] = useState<ProductsState>({
    requestKey: '',
    data: null,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()

    getProducts(page, limit, { name, minPrice, maxPrice }, controller.signal)
      .then((data) => setState({ requestKey, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({
          requestKey,
          data: null,
          error: error instanceof Error ? error.message : 'Error al cargar productos.',
        })
      })

    return () => controller.abort()
  }, [page, limit, name, minPrice, maxPrice, refreshKey, requestKey])

  const isCurrentRequest = state.requestKey === requestKey

  return {
    data: isCurrentRequest ? state.data : null,
    error: isCurrentRequest ? state.error : null,
    isLoading: !isCurrentRequest,
  }
}
