import { useEffect, useState } from 'react'
import { getProduct } from '../services/products.service'
import type { Product } from '../types/product.types'

interface ProductState {
  id: string
  product: Product | null
  error: string | null
}

export function useProduct(id: string | null) {
  const [state, setState] = useState<ProductState>({
    id: '',
    product: null,
    error: null,
  })

  useEffect(() => {
    if (!id) {
      return
    }

    const controller = new AbortController()

    getProduct(id, controller.signal)
      .then((product) => setState({ id, product, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({
          id,
          product: null,
          error: error instanceof Error ? error.message : 'Error al cargar el producto.',
        })
      })

    return () => controller.abort()
  }, [id])

  const isCurrentRequest = id !== null && state.id === id

  return {
    product: isCurrentRequest ? state.product : null,
    error: isCurrentRequest ? state.error : null,
    isLoading: id !== null && !isCurrentRequest,
  }
}
