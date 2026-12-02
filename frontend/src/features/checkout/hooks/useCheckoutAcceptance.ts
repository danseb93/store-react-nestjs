import { useEffect, useState } from 'react'
import { getWompiAcceptance } from '../services/checkout.service'
import type { WompiAcceptance } from '../types/checkout.types'
import { getCheckoutErrorMessage } from '../utils/checkoutErrors'

export function useCheckoutAcceptance() {
  const [acceptance, setAcceptance] = useState<WompiAcceptance | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getWompiAcceptance(controller.signal)
      .then(setAcceptance)
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(getCheckoutErrorMessage(caught))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [reloadKey])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  return { acceptance, isLoading, error, setError, setIsLoading, reload }
}
