import { Icon } from '../../../shared/components/Icon'
import type { TransactionStatusPanelProps } from '../interfaces/checkout-ui.interface'

export function TransactionStatusPanel({ transaction, error, isFinal, onRetryStatus, onClose }: TransactionStatusPanelProps) {
  const isApproved = transaction.status === 'APPROVED'
  return (
    <div className="px-6 py-12 text-center sm:px-12">
      <span className={`mx-auto grid size-16 place-items-center rounded-2xl ${isApproved ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand'}`}><Icon className="size-8" name={isApproved ? 'check' : 'bag'} /></span>
      <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">{isApproved ? '¡Pago aprobado!' : isFinal ? 'No se pudo aprobar el pago' : 'Estamos confirmando tu pago'}</h3>
      <p aria-live="polite" className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{transaction.statusMessage || (isFinal ? `Estado: ${transaction.status}` : 'Wompi está procesando la transacción. No vuelvas a enviar los datos de tu tarjeta.')}</p>
      <p className="mt-4 text-xs text-subtle">Referencia: <span className="font-semibold">{transaction.reference}</span></p>
      {error && <div className="mx-auto mt-5 max-w-md rounded-xl bg-danger-soft p-3 text-sm text-danger" role="alert"><p>{error}</p><button className="mt-2 font-bold underline" onClick={onRetryStatus} type="button">Consultar estado nuevamente</button></div>}
      {isFinal && <button className="mt-7 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-strong" onClick={onClose} type="button">Volver al catálogo</button>}
    </div>
  )
}
