import type { DeliveryStepProps } from '../interfaces/checkout-ui.interface'

export function DeliveryStep({ delivery, onChange, onSubmit, onBack }: DeliveryStepProps) {
  return (
    <form className="space-y-5 p-5 sm:p-8" onSubmit={onSubmit}>
      <div>
        <h3 className="font-extrabold text-ink">Información de entrega</h3>
        <p className="mt-1 text-sm text-muted">Indica dónde y a quién debemos entregar tu pedido.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-ink">
          País
          <input autoComplete="country-name" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none" readOnly value="Colombia" />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Departamento
          <input autoComplete="address-level1" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={100} minLength={2} onChange={(event) => onChange('department', event.target.value)} required value={delivery.department} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Ciudad o municipio
          <input autoComplete="address-level2" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={100} minLength={2} onChange={(event) => onChange('city', event.target.value)} required value={delivery.city} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Código postal
          <input autoComplete="postal-code" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={20} minLength={3} onChange={(event) => onChange('postalCode', event.target.value)} required value={delivery.postalCode} />
        </label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">
          Dirección
          <input autoComplete="street-address" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={255} minLength={5} onChange={(event) => onChange('addressLine', event.target.value)} required value={delivery.addressLine} />
        </label>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">
          Indicaciones adicionales (opcional)
          <textarea autoComplete="off" className="mt-2 min-h-20 w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={500} onChange={(event) => onChange('deliveryInstructions', event.target.value)} value={delivery.deliveryInstructions} />
        </label>
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button className="rounded-xl border border-line px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-surface-muted" onClick={onBack} type="button">Volver a identificación</button>
        <button className="flex-1 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong" type="submit">Continuar al pago</button>
      </div>
    </form>
  )
}
