import { Icon } from '../../../shared/components/Icon'
import type { TransactionStatusPanelProps } from '../interfaces/checkout-ui.interface'

export function TransactionStatusPanel({ transaction, error, isFinal, onRetryStatus, onClose }: TransactionStatusPanelProps) {
  if (!isFinal) {
    return (
      <div aria-live="polite" className="space-y-4 px-6 py-12 text-center sm:px-12" role="status">
        <svg aria-hidden="true" className="mx-auto size-10 animate-spin text-brand" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-20" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
          <circle className="opacity-90" cx="12" cy="12" r="9" stroke="currentColor" strokeDasharray="34 22" strokeLinecap="round" strokeWidth="3" />
        </svg>
        <h3 className="text-xl font-extrabold text-ink">Validando su pago</h3>
        <p className="text-sm leading-6 text-muted">Estamos validando la información de tu pago.</p>
        {error && <div className="mx-auto mt-5 max-w-md rounded-xl bg-danger-soft p-3 text-sm text-danger" role="alert"><p>{error}</p><button className="mt-2 font-bold underline" onClick={onRetryStatus} type="button">Consultar estado nuevamente</button></div>}
      </div>
    )
  }

  const isApproved = transaction.status === 'APPROVED'
  const statusMessage = transaction.statusMessage || (isFinal && !isApproved ? `Estado: ${transaction.status}` : null)
  return (
    <div className="px-6 py-12 text-center sm:px-12">
      <span className={`mx-auto grid size-16 place-items-center rounded-2xl ${isApproved ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand'}`}><Icon className="size-8" name={isApproved ? 'check' : 'bag'} /></span>
      <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">{isApproved ? '¡Pago aprobado!' : isFinal ? 'No se pudo aprobar el pago' : 'Validando su pago'}</h3>
      {statusMessage && <p aria-live="polite" className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{statusMessage}</p>}
      {error && <div className="mx-auto mt-5 max-w-md rounded-xl bg-danger-soft p-3 text-sm text-danger" role="alert"><p>{error}</p><button className="mt-2 font-bold underline" onClick={onRetryStatus} type="button">Consultar estado nuevamente</button></div>}
      {isFinal && <button className="mt-7 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-strong" onClick={onClose} type="button">Volver al catálogo</button>}
    </div>
  )
}
