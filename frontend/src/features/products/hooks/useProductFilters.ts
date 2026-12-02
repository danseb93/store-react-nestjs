import { useState, type FormEvent } from 'react'
import type { ProductFilters } from '../types/product.types'
import { parsePrice } from '../utils/formatPrice'

export function useProductFilters(onApply: (filters: ProductFilters) => void, onClear: () => void) {
  const [name, setName] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [validationMessage, setValidationMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const min = parsePrice(minPrice)
    const max = parsePrice(maxPrice)

    if ((minPrice && min === undefined) || (maxPrice && max === undefined)) {
      setValidationMessage('Ingresa un precio válido.')
      return
    }
    if (min !== undefined && max !== undefined && min > max) {
      setValidationMessage('El precio mínimo no puede superar al máximo.')
      return
    }

    setValidationMessage('')
    onApply({
      name: name.trim() || undefined,
      minPrice: min,
      maxPrice: max,
    })
  }

  function handleClear() {
    setName('')
    setMinPrice('')
    setMaxPrice('')
    setValidationMessage('')
    onClear()
  }

  return {
    name, setName,
    minPrice, setMinPrice,
    maxPrice, setMaxPrice,
    validationMessage,
    handleSubmit,
    handleClear,
  }
}
