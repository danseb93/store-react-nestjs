import { Icon } from '../../../shared/components/Icon'
import type { CardBrand } from '../utils/cardValidation'
import type { PaymentStepProps } from '../interfaces/checkout-ui.interface'

function CardBrandIndicator({ brand }: { brand: CardBrand }) {
  if (brand === 'visa') return <span aria-label="Visa" className="rounded bg-blue-50 px-2 py-1 text-xs font-black italic tracking-wide text-blue-800">VISA</span>
  if (brand === 'mastercard') return <span aria-label="Mastercard" className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><span aria-hidden="true" className="flex"><span className="size-4 rounded-full bg-red-600" /><span className="-ml-1.5 size-4 rounded-full bg-amber-400/90" /></span>Mastercard</span>
  return <span className="text-xs font-semibold text-muted">{brand === 'other' ? 'Otra tarjeta' : 'Visa · Mastercard'}</span>
}

function formatCardNumber(value: string) {
  return value.replace(/(.{4})/g, '$1 ').trim()
}

export function PaymentStep(props: PaymentStepProps) {
  const { acceptance, acceptanceError, isLoadingAcceptance, isLoadingQuote, cardBrand, form, formError, acceptedTerms, acceptedPersonalData } = props
  if (acceptanceError) {
    return (
      <div className="p-5 sm:p-8">
        <div className="rounded-2xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger" role="alert">
          <p>{acceptanceError}</p>
          <button className="mt-3 font-bold underline" onClick={props.onReloadAcceptance} type="button">Volver a cargar</button>
        </div>
      </div>
    )
  }
  if (isLoadingAcceptance || !acceptance) {
    return <div aria-live="polite" className="grid min-h-56 place-items-center p-5 text-sm font-medium text-muted sm:p-8">Cargando los documentos de aceptación…</div>
  }

  return (
    <div className="p-5 sm:p-8">
      <form className="space-y-5" onSubmit={props.onSubmit}>
        <div><h3 className="font-extrabold text-ink">Datos de pago</h3><p className="mt-1 text-sm text-muted">Usa una tarjeta de prueba válida para el entorno sandbox de Wompi.</p></div>
        <label className="block text-sm font-semibold text-ink">Nombre en la tarjeta<input autoComplete="cc-name" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={100} minLength={5} onChange={(event) => props.onChange('cardHolder', event.target.value)} required value={form.cardHolder} /></label>
        <label className="block text-sm font-semibold text-ink"><span className="flex items-center justify-between gap-3"><span>Número de tarjeta</span><CardBrandIndicator brand={cardBrand} /></span><input autoComplete="cc-number" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal tracking-[0.12em] text-ink outline-none transition focus:border-brand" inputMode="numeric" maxLength={23} onChange={(event) => props.onChange('cardNumber', event.target.value.replace(/\D/g, '').slice(0, 19))} placeholder="0000 0000 0000 0000" required type="text" value={formatCardNumber(form.cardNumber)} /></label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block text-sm font-semibold text-ink">Mes<input autoComplete="cc-exp-month" className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" inputMode="numeric" maxLength={2} onChange={(event) => props.onChange('expirationMonth', event.target.value.replace(/\D/g, '').slice(0, 2))} pattern="0[1-9]|1[0-2]" placeholder="MM" required value={form.expirationMonth} /></label>
          <label className="block text-sm font-semibold text-ink">Año<input autoComplete="cc-exp-year" className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" inputMode="numeric" maxLength={2} onChange={(event) => props.onChange('expirationYear', event.target.value.replace(/\D/g, '').slice(0, 2))} pattern="[0-9]{2}" placeholder="AA" required value={form.expirationYear} /></label>
          <label className="block text-sm font-semibold text-ink">CVC<input autoComplete="cc-csc" className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" inputMode="numeric" maxLength={4} minLength={3} onChange={(event) => props.onChange('cvc', event.target.value.replace(/\D/g, '').slice(0, 4))} pattern="[0-9]{3,4}" placeholder="•••" required type="password" value={form.cvc} /></label>
          <label className="block text-sm font-semibold text-ink">Cuotas<select className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" onChange={(event) => props.onChange('installments', event.target.value)} value={form.installments}>{Array.from({ length: 36 }, (_, index) => index + 1).map((installment) => <option key={installment} value={installment}>{installment}</option>)}</select></label>
        </div>
        <fieldset className="space-y-3 rounded-2xl border border-line p-4">
          <legend className="px-1 text-sm font-bold text-ink">Autorizaciones de Wompi</legend>
          <label className="flex items-start gap-3 text-xs leading-5 text-muted"><input checked={acceptedTerms} className="mt-1 size-4 accent-brand" onChange={(event) => props.onAcceptedTermsChange(event.target.checked)} required type="checkbox" /><span>Acepto los <a className="font-bold text-brand underline" href={acceptance.acceptanceUrl} rel="noreferrer" target="_blank">términos y la política de privacidad de Wompi</a>.</span></label>
          <label className="flex items-start gap-3 text-xs leading-5 text-muted"><input checked={acceptedPersonalData} className="mt-1 size-4 accent-brand" onChange={(event) => props.onAcceptedPersonalDataChange(event.target.checked)} required type="checkbox" /><span>Autorizo el tratamiento de mis datos personales según la <a className="font-bold text-brand underline" href={acceptance.personalDataAuthUrl} rel="noreferrer" target="_blank">autorización de datos personales de Wompi</a>.</span></label>
        </fieldset>
        {formError && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">{formError}</p>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <button className="rounded-xl border border-line px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-surface-muted" onClick={props.onBack} type="button">Volver a entrega</button>
          <button className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60" disabled={isLoadingQuote} type="submit">{isLoadingQuote ? 'Calculando total…' : 'Continuar al resumen'}{!isLoadingQuote && <Icon className="size-4" name="chevron-right" />}</button>
        </div>
      </form>
    </div>
  )
}
