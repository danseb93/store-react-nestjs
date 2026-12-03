import { act, renderHook } from '@testing-library/react'
import { jest } from '@jest/globals'
import type { Transaction } from '../types/checkout.types'

const getTransaction = jest.fn<(...args: unknown[]) => Promise<Transaction>>()
await jest.unstable_mockModule('../services/checkout.service', () => ({
  getTransaction,
}))

const { useCheckoutPolling } = await import('./useCheckoutPolling')

const transaction: Transaction = {
  id: 'transaction-1',
  reference: 'store-transaction-1',
  amountInCents: 5000,
  subtotalInCents: 4000,
  taxRate: 0.19,
  taxInCents: 760,
  deliveryFeeInCents: 240,
  currency: 'COP',
  status: 'PENDING',
  statusMessage: null,
  createdAt: '2026-12-02T10:00:00.000Z',
  redirectUrl: null,
}

describe('checkout status polling', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    getTransaction.mockReset()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('polls pending transactions and invokes approval when the final state arrives', async () => {
    const approved: Transaction = {
      ...transaction,
      status: 'APPROVED',
      statusMessage: 'Pago aprobado',
    }
    const setTransaction = jest.fn()
    const onApproved = jest.fn()
    getTransaction.mockResolvedValue(approved)
    renderHook(() => useCheckoutPolling(transaction, setTransaction, onApproved))

    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500)
    })

    expect(getTransaction).toHaveBeenCalledWith(
      'transaction-1',
      expect.any(AbortSignal),
    )
    expect(setTransaction).toHaveBeenCalledWith(approved)
    expect(onApproved).toHaveBeenCalledTimes(1)
  })

  it('surfaces polling errors and retries after a user request', async () => {
    const setTransaction = jest.fn()
    getTransaction.mockRejectedValueOnce(new Error('API no disponible'))
    getTransaction.mockResolvedValueOnce(transaction)
    const { result } = renderHook(() =>
      useCheckoutPolling(transaction, setTransaction, jest.fn()),
    )

    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500)
    })
    expect(result.current.error).toBe('API no disponible')

    act(() => result.current.retry())
    await act(async () => {
      await jest.advanceTimersByTimeAsync(2500)
    })
    expect(getTransaction).toHaveBeenCalledTimes(2)
    expect(result.current.error).toBeNull()
    expect(setTransaction).toHaveBeenCalledWith(transaction)
  })

  it('does not poll a final transaction', async () => {
    renderHook(() =>
      useCheckoutPolling(
        { ...transaction, status: 'DECLINED' },
        jest.fn(),
        jest.fn(),
      ),
    )

    await act(async () => {
      await jest.advanceTimersByTimeAsync(10_000)
    })

    expect(getTransaction).not.toHaveBeenCalled()
  })
})
