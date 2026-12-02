import { Icon } from '../../../shared/components/Icon'
import { formatPrice } from '../../products/utils/formatPrice'
import type { SummaryStepProps } from '../interfaces/checkout-ui.interface'

export function SummaryStep({ items, delivery, form, cardBrand, total, formError, isSubmitting, onBack, onConfirm }: SummaryStepProps) {
  return (
    <div className="space-y-6 p-5 sm:p-8">
      <div><h3 className="font-extrabold text-ink">Revisa tu compra</h3><p className="mt-1 text-sm text-muted">Confirma los datos antes de enviar el pago.</p></div>
      <div className="grid gap-5 rounded-2xl border border-line p-5 sm:grid-cols-2">
        <div><h4 className="text-sm font-bold text-ink">Información de entrega</h4><address className="mt-2 not-italic text-sm leading-6 text-muted">{delivery.recipientName}<br />{delivery.addressLine}<br />{delivery.city}, {delivery.department} · {delivery.postalCode}<br />Colombia<br />{delivery.phone}<br />{delivery.customerEmail}{delivery.deliveryInstructions.trim() && <><br />Indicaciones: {delivery.deliveryInstructions}</>}</address></div>
        <div><h4 className="text-sm font-bold text-ink">Método de pago</h4><p className="mt-2 text-sm leading-6 text-muted">{form.cardHolder}<br />{cardBrand === 'visa' ? 'Visa' : cardBrand === 'mastercard' ? 'Mastercard' : 'Tarjeta'} ···· {form.cardNumber.slice(-4)}</p></div>
      </div>
      <div>
        <h4 className="text-sm font-bold text-ink">Productos</h4>
        <ul className="mt-3 divide-y divide-line border-y border-line">{items.map(({ product, quantity }) => <li className="flex items-center justify-between gap-4 py-3 text-sm" key={product.id}><span className="text-muted"><span className="font-semibold text-ink">{product.name}</span><span className="ml-2">× {quantity}</span></span><span className="shrink-0 font-bold text-ink">{formatPrice(product.price * quantity)}</span></li>)}</ul>
        <div className="flex items-center justify-between pt-4"><span className="text-sm font-semibold text-muted">Total estimado</span><span className="text-xl font-extrabold text-ink">{formatPrice(total)}</span></div>
        <p className="mt-1 text-xs leading-5 text-muted">El servidor confirma el total con los precios vigentes antes del cobro.</p>
      </div>
      {formError && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">{formError}</p>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button className="rounded-xl border border-line px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-surface-muted" onClick={onBack} type="button">Volver al pago</button>
        <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} onClick={onConfirm} type="button">{isSubmitting ? 'Tokenizando y procesando…' : `Confirmar y pagar ${formatPrice(total)}`}{!isSubmitting && <Icon className="size-4" name="chevron-right" />}</button>
      </div>
      <p className="text-center text-[11px] leading-5 text-subtle">Los datos de la tarjeta se tokenizan directamente con Wompi. Nunca se guardan en el navegador ni se envían a nuestra API.</p>
    </div>
  )
}
