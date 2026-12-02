import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from '../../../shared/components/Icon'
import { formatPrice } from '../../products/utils/formatPrice'
import {
  createCardTransaction,
  getTransaction,
  getWompiAcceptance,
  tokenizeCard,
} from '../services/checkout.service'
import type {
  CardDetails,
  CartItem,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'

interface CheckoutDialogProps {
  items: CartItem[]
  onClose: () => void
  onPaymentApproved: () => void
}

interface PaymentForm {
  customerEmail: string
  cardHolder: string
  cardNumber: string
  expirationMonth: string
  expirationYear: string
  cvc: string
  installments: string
}

const EMPTY_FORM: PaymentForm = {
  customerEmail: '',
  cardHolder: '',
  cardNumber: '',
  expirationMonth: '',
  expirationYear: '',
  cvc: '',
  installments: '1',
}

const FINAL_STATUSES = new Set<Transaction['status']>([
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
])

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No fue posible procesar el pago. Inténtalo nuevamente.'
}

export function CheckoutDialog({
  items,
  onClose,
  onPaymentApproved,
}: CheckoutDialogProps) {
  const [form, setForm] = useState<PaymentForm>(EMPTY_FORM)
  const [acceptance, setAcceptance] = useState<WompiAcceptance | null>(null)
  const [isLoadingAcceptance, setIsLoadingAcceptance] = useState(true)
  const [acceptanceError, setAcceptanceError] = useState<string | null>(null)
  const [termsReload, setTermsReload] = useState(0)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPersonalData, setAcceptedPersonalData] = useState(false)
  const [transaction, setTransaction] = useState<Transaction | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [pollError, setPollError] = useState<string | null>(null)
  const [pollCycle, setPollCycle] = useState(0)
  const [idempotencyKey] = useState(() => window.crypto.randomUUID())

  useEffect(() => {
    const controller = new AbortController()

    getWompiAcceptance(controller.signal)
      .then(setAcceptance)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setAcceptanceError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingAcceptance(false)
      })

    return () => controller.abort()
  }, [termsReload])

  const transactionId = transaction?.id
  const transactionStatus = transaction?.status

  useEffect(() => {
    if (!transactionId || transactionStatus !== 'PENDING') return
    const currentTransactionId = transactionId

    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    let attempts = 0

    async function poll() {
      if (attempts >= 20) {
        setPollError('El pago sigue pendiente. Consulta su estado nuevamente.')
        return
      }

      attempts += 1
      try {
        const current = await getTransaction(
          currentTransactionId,
          controller.signal,
        )
        if (controller.signal.aborted) return

        setTransaction(current)
        setPollError(null)
        if (current.status === 'APPROVED') onPaymentApproved()
        if (current.status === 'PENDING') {
          timer = setTimeout(() => void poll(), 3000)
        }
      } catch (error: unknown) {
        if (controller.signal.aborted) return
        setPollError(getErrorMessage(error))
      }
    }

    timer = setTimeout(() => void poll(), 2500)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [transactionId, transactionStatus, pollCycle, onPaymentApproved])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting && !transaction) onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isSubmitting, onClose, transaction])

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )
  const isPending = transaction?.status === 'PENDING'
  const isFinal = transaction ? FINAL_STATUSES.has(transaction.status) : false

  function updateForm<Key extends keyof PaymentForm>(
    key: Key,
    value: PaymentForm[Key],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!acceptance) {
      setFormError('No están disponibles los datos de aceptación de Wompi.')
      return
    }
    if (!acceptedTerms || !acceptedPersonalData) {
      setFormError('Debes aceptar ambos documentos para continuar.')
      return
    }

    setFormError(null)
    setIsSubmitting(true)

    const card: CardDetails = {
      number: form.cardNumber,
      cvc: form.cvc,
      exp_month: form.expirationMonth,
      exp_year: form.expirationYear,
      card_holder: form.cardHolder.trim(),
    }

    try {
      const cardToken = await tokenizeCard(card, acceptance.publicKey)
      setForm((current) => ({
        ...current,
        cardHolder: '',
        cardNumber: '',
        expirationMonth: '',
        expirationYear: '',
        cvc: '',
      }))

      const created = await createCardTransaction({
        idempotencyKey,
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
        customerEmail: form.customerEmail.trim(),
        cardToken,
        installments: Number(form.installments),
        acceptanceToken: acceptance.acceptanceToken,
        acceptPersonalAuth: acceptance.personalDataAuthToken,
        acceptedTerms: true,
        acceptedPersonalData: true,
      })
      setTransaction(created)
      if (created.status === 'APPROVED') onPaymentApproved()
    } catch (error: unknown) {
      setFormError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleBackdropClick() {
    if (!isSubmitting && !isPending) onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={handleBackdropClick}
    >
      <section
        aria-labelledby="checkout-dialog-title"
        aria-modal="true"
        className="relative my-auto w-full max-w-5xl overflow-hidden rounded-[28px] bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="flex items-start justify-between border-b border-line px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Pago seguro con Wompi
            </p>
            <h2
              className="mt-1 text-2xl font-extrabold tracking-tight text-ink"
              id="checkout-dialog-title"
            >
              Finaliza tu compra
            </h2>
          </div>
          <button
            aria-label="Cerrar pago"
            className="grid size-10 place-items-center rounded-full bg-surface-muted text-muted transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            disabled={isSubmitting || isPending}
            onClick={onClose}
            type="button"
          >
            <Icon className="size-5" name="close" />
          </button>
        </header>

        {transaction ? (
          <TransactionStatusPanel
            error={pollError}
            isFinal={isFinal}
            onClose={onClose}
            onRetryStatus={() => {
              setPollError(null)
              setPollCycle((current) => current + 1)
            }}
            transaction={transaction}
          />
        ) : (
          <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
            <aside className="border-b border-line bg-brand-pale p-5 sm:p-8 lg:border-b-0 lg:border-r">
              <h3 className="font-extrabold text-ink">Resumen del pedido</h3>
              <ul className="mt-4 space-y-3">
                {items.map(({ product, quantity }) => (
                  <li
                    className="flex items-start justify-between gap-3 text-sm"
                    key={product.id}
                  >
                    <span className="min-w-0 text-muted">
                      <span className="font-semibold text-ink">{product.name}</span>
                      <span className="ml-2">× {quantity}</span>
                    </span>
                    <span className="shrink-0 font-bold text-ink">
                      {formatPrice(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <span className="text-sm font-semibold text-muted">
                  Total estimado
                </span>
                <span className="text-xl font-extrabold text-ink">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted">
                El valor definitivo se calcula en el servidor con los precios
                actuales del catálogo.
              </p>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success-soft text-success">
                  <Icon className="size-4" name="check" />
                </span>
                <p className="text-xs leading-5 text-muted">
                  Los datos de la tarjeta se tokenizan directamente con Wompi y
                  no se envían a nuestra API.
                </p>
              </div>
            </aside>

            <div className="p-5 sm:p-8">
              {acceptanceError ? (
                <div
                  className="rounded-2xl border border-danger/20 bg-danger-soft p-4 text-sm text-danger"
                  role="alert"
                >
                  <p>{acceptanceError}</p>
                  <button
                    className="mt-3 font-bold underline"
                    onClick={() => {
                      setIsLoadingAcceptance(true)
                      setAcceptanceError(null)
                      setTermsReload((current) => current + 1)
                    }}
                    type="button"
                  >
                    Volver a cargar
                  </button>
                </div>
              ) : isLoadingAcceptance || !acceptance ? (
                <div
                  aria-live="polite"
                  className="grid min-h-56 place-items-center text-sm font-medium text-muted"
                >
                  Cargando los documentos de aceptación…
                </div>
              ) : (
                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div>
                    <h3 className="font-extrabold text-ink">Datos de pago</h3>
                    <p className="mt-1 text-xs text-muted">
                      Tarjeta de crédito o débito procesada por Wompi.
                    </p>
                  </div>

                  <label className="block text-sm font-semibold text-ink">
                    Correo para el comprobante
                    <input
                      autoComplete="email"
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                      maxLength={254}
                      onChange={(event) =>
                        updateForm('customerEmail', event.target.value)
                      }
                      required
                      type="email"
                      value={form.customerEmail}
                    />
                  </label>

                  <label className="block text-sm font-semibold text-ink">
                    Nombre en la tarjeta
                    <input
                      autoComplete="cc-name"
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                      maxLength={100}
                      onChange={(event) =>
                        updateForm('cardHolder', event.target.value)
                      }
                      required
                      type="text"
                      value={form.cardHolder}
                    />
                  </label>

                  <label className="block text-sm font-semibold text-ink">
                    Número de tarjeta
                    <input
                      autoComplete="cc-number"
                      className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-normal tracking-[0.12em] text-ink outline-none transition focus:border-brand"
                      inputMode="numeric"
                      maxLength={19}
                      minLength={13}
                      onChange={(event) =>
                        updateForm(
                          'cardNumber',
                          event.target.value.replace(/\D/g, '').slice(0, 19),
                        )
                      }
                      pattern="[0-9]{13,19}"
                      placeholder="Solo números"
                      required
                      type="text"
                      value={form.cardNumber}
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <label className="block text-sm font-semibold text-ink">
                      Mes
                      <input
                        autoComplete="cc-exp-month"
                        className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                        inputMode="numeric"
                        maxLength={2}
                        onChange={(event) =>
                          updateForm(
                            'expirationMonth',
                            event.target.value.replace(/\D/g, '').slice(0, 2),
                          )
                        }
                        pattern="0[1-9]|1[0-2]"
                        placeholder="MM"
                        required
                        type="text"
                        value={form.expirationMonth}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Año
                      <input
                        autoComplete="cc-exp-year"
                        className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                        inputMode="numeric"
                        maxLength={2}
                        onChange={(event) =>
                          updateForm(
                            'expirationYear',
                            event.target.value.replace(/\D/g, '').slice(0, 2),
                          )
                        }
                        pattern="[0-9]{2}"
                        placeholder="AA"
                        required
                        type="text"
                        value={form.expirationYear}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      CVC
                      <input
                        autoComplete="cc-csc"
                        className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                        inputMode="numeric"
                        maxLength={4}
                        minLength={3}
                        onChange={(event) =>
                          updateForm(
                            'cvc',
                            event.target.value.replace(/\D/g, '').slice(0, 4),
                          )
                        }
                        pattern="[0-9]{3,4}"
                        placeholder="•••"
                        required
                        type="password"
                        value={form.cvc}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Cuotas
                      <select
                        className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-3 text-sm font-normal text-ink outline-none transition focus:border-brand"
                        onChange={(event) =>
                          updateForm('installments', event.target.value)
                        }
                        value={form.installments}
                      >
                        {Array.from({ length: 36 }, (_, index) => index + 1).map(
                          (installment) => (
                            <option key={installment} value={installment}>
                              {installment}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>

                  <fieldset className="space-y-3 rounded-2xl border border-line p-4">
                    <legend className="px-1 text-sm font-bold text-ink">
                      Autorizaciones de Wompi
                    </legend>
                    <label className="flex items-start gap-3 text-xs leading-5 text-muted">
                      <input
                        checked={acceptedTerms}
                        className="mt-1 size-4 accent-brand"
                        onChange={(event) =>
                          setAcceptedTerms(event.target.checked)
                        }
                        required
                        type="checkbox"
                      />
                      <span>
                        Acepto los{' '}
                        <a
                          className="font-bold text-brand underline"
                          href={acceptance.acceptanceUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          términos y la política de privacidad de Wompi
                        </a>
                        .
                      </span>
                    </label>
                    <label className="flex items-start gap-3 text-xs leading-5 text-muted">
                      <input
                        checked={acceptedPersonalData}
                        className="mt-1 size-4 accent-brand"
                        onChange={(event) =>
                          setAcceptedPersonalData(event.target.checked)
                        }
                        required
                        type="checkbox"
                      />
                      <span>
                        Autorizo el tratamiento de mis datos personales según la{' '}
                        <a
                          className="font-bold text-brand underline"
                          href={acceptance.personalDataAuthUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          autorización de datos personales de Wompi
                        </a>
                        .
                      </span>
                    </label>
                  </fieldset>

                  {formError && (
                    <p
                      className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger"
                      role="alert"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isSubmitting || !acceptedTerms || !acceptedPersonalData}
                    type="submit"
                  >
                    {isSubmitting ? (
                      'Tokenizando y procesando…'
                    ) : (
                      <>
                        Pagar {formatPrice(total)}
                        <Icon className="size-4" name="chevron-right" />
                      </>
                    )}
                  </button>
                  <p className="text-center text-[11px] leading-5 text-subtle">
                    La tarjeta se cifra para Wompi. Nunca guardamos el número ni
                    el código de seguridad.
                  </p>
                </form>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

interface TransactionStatusPanelProps {
  transaction: Transaction
  error: string | null
  isFinal: boolean
  onRetryStatus: () => void
  onClose: () => void
}

function TransactionStatusPanel({
  transaction,
  error,
  isFinal,
  onRetryStatus,
  onClose,
}: TransactionStatusPanelProps) {
  const isApproved = transaction.status === 'APPROVED'

  return (
    <div className="px-6 py-12 text-center sm:px-12">
      <span
        className={`mx-auto grid size-16 place-items-center rounded-2xl ${
          isApproved ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand'
        }`}
      >
        <Icon className="size-8" name={isApproved ? 'check' : 'bag'} />
      </span>
      <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
        {isApproved
          ? '¡Pago aprobado!'
          : isFinal
            ? 'No se pudo aprobar el pago'
            : 'Estamos confirmando tu pago'}
      </h3>
      <p aria-live="polite" className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {transaction.statusMessage ||
          (isFinal
            ? `Estado: ${transaction.status}`
            : 'Wompi está procesando la transacción. No vuelvas a enviar los datos de tu tarjeta.')}
      </p>
      <p className="mt-4 text-xs text-subtle">
        Referencia: <span className="font-semibold">{transaction.reference}</span>
      </p>

      {error && (
        <div
          className="mx-auto mt-5 max-w-md rounded-xl bg-danger-soft p-3 text-sm text-danger"
          role="alert"
        >
          <p>{error}</p>
          <button
            className="mt-2 font-bold underline"
            onClick={onRetryStatus}
            type="button"
          >
            Consultar estado nuevamente
          </button>
        </div>
      )}

      {isFinal && (
        <button
          className="mt-7 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-strong"
          onClick={onClose}
          type="button"
        >
          {isApproved ? 'Volver al catálogo' : 'Cerrar'}
        </button>
      )}
    </div>
  )
}
