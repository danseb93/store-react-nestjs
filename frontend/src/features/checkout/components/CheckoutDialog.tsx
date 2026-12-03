import { Icon } from '../../../shared/components/Icon'
import { useCheckout } from '../hooks/useCheckout'
import type { CheckoutDialogProps } from '../interfaces/checkout-ui.interface'
import { CheckoutSteps } from './CheckoutSteps'
import { DeliveryStep } from './DeliveryStep'
import { IdentificationStep } from './IdentificationStep'
import { PaymentStep } from './PaymentStep'
import { SummaryStep } from './SummaryStep'
import { TransactionStatusPanel } from './TransactionStatusPanel'

export function CheckoutDialog(props: CheckoutDialogProps) {
  const checkout = useCheckout(props.items, props.onClose, props.onPaymentApproved)
  const handleBackdropClick = () => {
    if (!checkout.isSubmitting && !checkout.isRecovering && !checkout.isPending) props.onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/55 p-3 backdrop-blur-sm sm:p-5" onClick={handleBackdropClick}>
      <section aria-labelledby="checkout-dialog-title" aria-modal="true" className="relative my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-surface shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog">
        <header className="flex items-start justify-between border-b border-line px-5 py-5 sm:px-8">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Pago seguro con Wompi</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink" id="checkout-dialog-title">Finaliza tu compra</h2></div>
          <button aria-label="Cerrar compra" className="grid size-10 place-items-center rounded-full bg-surface-muted text-muted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40" disabled={checkout.isSubmitting || checkout.isRecovering || checkout.isPending} onClick={props.onClose} type="button"><Icon className="size-5" name="close" /></button>
        </header>
        <CheckoutSteps step={checkout.step} />
        {checkout.step === 'identification' && <IdentificationStep delivery={checkout.delivery} onChange={checkout.updateDelivery} onSubmit={checkout.handleIdentificationSubmit} />}
        {checkout.step === 'delivery' && <DeliveryStep delivery={checkout.delivery} onChange={checkout.updateDelivery} onSubmit={checkout.handleDeliverySubmit} onBack={() => checkout.setStep('identification')} />}
        {checkout.step === 'payment' && <PaymentStep acceptance={checkout.acceptance} acceptanceError={checkout.acceptanceError} isLoadingAcceptance={checkout.isLoadingAcceptance} isLoadingQuote={checkout.isLoadingQuote} cardBrand={checkout.cardBrand} form={checkout.form} formError={checkout.formError} acceptedTerms={checkout.acceptedTerms} acceptedPersonalData={checkout.acceptedPersonalData} onChange={checkout.updatePayment} onAcceptedTermsChange={checkout.setAcceptedTerms} onAcceptedPersonalDataChange={checkout.setAcceptedPersonalData} onReloadAcceptance={checkout.reloadAcceptance} onSubmit={checkout.handlePaymentSubmit} onBack={() => checkout.setStep('delivery')} />}
        {checkout.step === 'summary' && <SummaryStep quote={checkout.quote} isLoadingQuote={checkout.isLoadingQuote} delivery={checkout.delivery} form={checkout.form} cardBrand={checkout.cardBrand} formError={checkout.formError} isSubmitting={checkout.isSubmitting} onBack={() => { checkout.setFormError(null); checkout.setStep('payment') }} onConfirm={() => void checkout.handleConfirmPayment()} />}
        {checkout.step === 'status' && checkout.transaction && <TransactionStatusPanel transaction={checkout.transaction} error={checkout.pollError} isFinal={checkout.isFinal} onRetryStatus={checkout.retryPolling} onClose={() => { checkout.finishCheckout(); props.onClose() }} />}
        {checkout.step === 'status' && !checkout.transaction && checkout.isSubmitting && <div aria-live="polite" className="space-y-4 px-6 py-12 text-center sm:px-12" role="status">
          <svg aria-hidden="true" className="mx-auto size-10 animate-spin text-brand" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-20" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
            <circle className="opacity-90" cx="12" cy="12" r="9" stroke="currentColor" strokeDasharray="34 22" strokeLinecap="round" strokeWidth="3" />
          </svg>
          <h3 className="text-xl font-extrabold text-ink">{checkout.paymentProgress === 'validating' ? 'Validando su pago' : 'Procesando pago'}</h3>
          <p className="text-sm leading-6 text-muted">{checkout.paymentProgress === 'validating' ? 'Estamos validando la información de tu pago.' : 'Estamos preparando tu pago.'}</p>
        </div>}
        {checkout.step === 'status' && !checkout.transaction && !checkout.isSubmitting && <div aria-live="polite" className="space-y-4 px-6 py-12 text-center sm:px-12" role="status">
          <h3 className="text-xl font-extrabold text-ink">Recuperando tu pago</h3>
          <p className="text-sm leading-6 text-muted">{checkout.isRecovering ? 'Consultando el estado de la transacción.' : checkout.recoveryError || 'No se pudo consultar la transacción.'}</p>
          {!checkout.isRecovering && <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button className="rounded-xl border border-line px-5 py-3 text-sm font-bold text-ink transition hover:bg-surface-muted" onClick={checkout.retryRecovery} type="button">Consultar nuevamente</button>
            <button className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-strong" onClick={checkout.restartCheckout} type="button">Volver al checkout</button>
          </div>}
        </div>}
      </section>
    </div>
  )
}
