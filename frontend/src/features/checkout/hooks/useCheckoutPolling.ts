import { useEffect, useState } from 'react'
import { getTransaction } from '../services/checkout.service'
import type { Transaction } from '../types/checkout.types'
import { getCheckoutErrorMessage } from '../utils/checkoutErrors'

export function useCheckoutPolling(
  transaction: Transaction | null,
  setTransaction: (transaction: Transaction) => void,
  onPaymentApproved: () => void,
) {
  const [error, setError] = useState<string | null>(null)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!transaction || transaction.status !== 'PENDING') return
    const transactionId = transaction.id
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    let attempts = 0

    async function poll() {
      if (attempts >= 20) {
        setError('El pago sigue pendiente. Consulta su estado nuevamente.')
        return
      }
      attempts += 1
      try {
        const current = await getTransaction(transactionId, controller.signal)
        if (controller.signal.aborted) return
        setTransaction(current)
        setError(null)
        if (current.status === 'APPROVED') onPaymentApproved()
        if (current.status === 'PENDING') timer = setTimeout(() => void poll(), 3000)
      } catch (caught: unknown) {
        if (!controller.signal.aborted) setError(getCheckoutErrorMessage(caught))
      }
    }

    timer = setTimeout(() => void poll(), 2500)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [transaction, setTransaction, onPaymentApproved, cycle])

  return { error, setError, retry: () => setCycle((current) => current + 1) }
}
