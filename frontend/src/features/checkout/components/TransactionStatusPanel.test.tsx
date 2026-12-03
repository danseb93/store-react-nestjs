import { fireEvent, render, screen } from '@testing-library/react'
import { jest } from '@jest/globals'
import { TransactionStatusPanel } from './TransactionStatusPanel'
import type {
  Transaction,
  TransactionStatus,
} from '../types/checkout.types'

const transaction: Transaction = {
  id: 'transaction-1',
  reference: 'store-reference-1',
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

describe('transaction status behavior', () => {
  it('shows a pending state and allows retrying after a status error', () => {
    const retry = jest.fn()
    render(
      <TransactionStatusPanel
        transaction={transaction}
        error="No se pudo consultar"
        isFinal={false}
        onRetryStatus={retry}
        onClose={jest.fn()}
      />,
    )

    expect(screen.getByText('Validando su pago')).toBeInTheDocument()
    expect(screen.getByText('Estamos validando la información de tu pago.')).toBeInTheDocument()
    expect(screen.queryByText('Wompi está procesando la transacción.')).toBeNull()
    expect(screen.queryByText(/Referencia:/)).toBeNull()
    expect(screen.queryByText(/No vuelvas a enviar/)).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo consultar')
    fireEvent.click(screen.getByRole('button', { name: 'Consultar estado nuevamente' }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('shows approval and exposes the catalog action only for final states', () => {
    const close = jest.fn()
    render(
      <TransactionStatusPanel
        transaction={{ ...transaction, status: 'APPROVED' }}
        error={null}
        isFinal
        onRetryStatus={jest.fn()}
        onClose={close}
      />,
    )

    expect(screen.getByText('¡Pago aprobado!')).toBeInTheDocument()
    expect(screen.queryByText('Estado: APPROVED')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Volver al catálogo' }))
    expect(close).toHaveBeenCalledTimes(1)
  })

  it.each(['DECLINED', 'VOIDED', 'ERROR', 'EXPIRED'] as TransactionStatus[])(
    'communicates the terminal %s result',
    (status) => {
    render(
      <TransactionStatusPanel
        transaction={{ ...transaction, status, statusMessage: `Estado ${status}` }}
        error={null}
        isFinal
        onRetryStatus={jest.fn()}
        onClose={jest.fn()}
      />,
    )

    expect(screen.getByText('No se pudo aprobar el pago')).toBeInTheDocument()
    expect(screen.getByText(`Estado ${status}`)).toBeInTheDocument()
    },
  )
})
