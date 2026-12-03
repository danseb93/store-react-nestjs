import { Icon } from '../../../shared/components/Icon'
import type { CheckoutStep } from '../interfaces/checkout-ui.interface'

const checkoutSteps: Array<{ id: CheckoutStep; label: string }> = [
  { id: 'identification', label: 'Identificación' },
  { id: 'delivery', label: 'Entrega' },
  { id: 'payment', label: 'Pago' },
  { id: 'summary', label: 'Resumen' },
  { id: 'status', label: 'Estado final' },
]

export function CheckoutSteps({ step }: { step: CheckoutStep }) {
  return (
    <ol aria-label="Pasos de compra" className="grid grid-cols-5 border-b border-line px-4 py-4 sm:px-8">
      {checkoutSteps.map(({ id, label }, index) => {
        const isCurrent = step === id
        const isComplete =
          checkoutSteps.findIndex(({ id: stepId }) => stepId === step) > index
        return (
          <li
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex items-center justify-center gap-2 text-center text-xs font-semibold sm:text-sm ${isCurrent || isComplete ? 'text-brand' : 'text-subtle'}`}
            key={id}
          >
            <span className={`grid size-7 shrink-0 place-items-center rounded-full ${isCurrent || isComplete ? 'bg-brand-soft text-brand' : 'bg-surface-muted text-subtle'}`}>
              {isComplete ? <Icon className="size-4" name="check" /> : index + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
