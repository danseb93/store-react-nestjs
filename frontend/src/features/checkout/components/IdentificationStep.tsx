import { Icon } from '../../../shared/components/Icon'
import type { IdentificationStepProps } from '../interfaces/checkout-ui.interface'

const legalIdTypes = ['CC', 'CE', 'NIT', 'TI', 'PP'] as const

export function IdentificationStep({ delivery, onChange, onSubmit }: IdentificationStepProps) {
  return (
    <form className="space-y-5 p-5 sm:p-8" onSubmit={onSubmit}>
      <div>
        <h3 className="font-extrabold text-ink">Datos de identificación</h3>
        <p className="mt-1 text-sm text-muted">Indica los datos de la persona que recibirá el pedido.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-ink">
          Nombre de quien recibe
          <input autoComplete="name" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={120} minLength={2} onChange={(event) => onChange('recipientName', event.target.value)} required value={delivery.recipientName} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Correo electrónico
          <input autoComplete="email" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={254} onChange={(event) => onChange('customerEmail', event.target.value)} required type="email" value={delivery.customerEmail} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Teléfono (incluye código de país)
          <input autoComplete="tel" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={30} minLength={7} name="phone" onChange={(event) => onChange('phone', event.target.value)} placeholder="573109999999" required type="tel" value={delivery.phone} />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Tipo de documento
          <select className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" onChange={(event) => {
            const type = legalIdTypes.find((option) => option === event.target.value)
            if (type) onChange('legalIdType', type)
          }} required value={delivery.legalIdType}>
            <option value="CC">Cédula de ciudadanía</option>
            <option value="CE">Cédula de extranjería</option>
            <option value="NIT">NIT</option>
            <option value="TI">Tarjeta de identidad</option>
            <option value="PP">Pasaporte</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-ink">
          Número de documento
          <input autoComplete="off" className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand" maxLength={30} minLength={3} name="legalId" onChange={(event) => onChange('legalId', event.target.value)} required type="text" value={delivery.legalId} />
        </label>
      </div>
      <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong" type="submit">
        Continuar a la entrega
        <Icon className="size-4" name="chevron-right" />
      </button>
    </form>
  )
}
