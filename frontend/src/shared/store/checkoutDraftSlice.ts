import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { DeliveryForm } from '../../features/checkout/interfaces/checkout-ui.interface'

export interface CheckoutDraft {
  delivery: DeliveryForm
  installments: string
  acceptedTerms: boolean
  acceptedPersonalData: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isCheckoutDraft(value: unknown): value is CheckoutDraft {
  if (!isRecord(value) || !isRecord(value.delivery)) return false

  const delivery = value.delivery
  const draftKeys = [
    'delivery',
    'installments',
    'acceptedTerms',
    'acceptedPersonalData',
  ]
  const deliveryKeys = [
    'country',
    'recipientName',
    'customerEmail',
    'phone',
    'legalId',
    'legalIdType',
    'addressLine',
    'city',
    'department',
    'postalCode',
    'deliveryInstructions',
  ]

  return Object.keys(value).every((key) => draftKeys.includes(key)) &&
    Object.keys(delivery).every((key) => deliveryKeys.includes(key)) &&
    delivery.country === 'CO' &&
    typeof delivery.recipientName === 'string' &&
    typeof delivery.customerEmail === 'string' &&
    typeof delivery.phone === 'string' &&
    typeof delivery.legalId === 'string' &&
    ['CC', 'CE', 'NIT', 'TI', 'PP'].includes(String(delivery.legalIdType)) &&
    typeof delivery.addressLine === 'string' &&
    typeof delivery.city === 'string' &&
    typeof delivery.department === 'string' &&
    typeof delivery.postalCode === 'string' &&
    typeof delivery.deliveryInstructions === 'string' &&
    typeof value.installments === 'string' &&
    typeof value.acceptedTerms === 'boolean' &&
    typeof value.acceptedPersonalData === 'boolean'
}

const checkoutDraftSlice = createSlice({
  name: 'checkoutDraft',
  initialState: null as CheckoutDraft | null,
  reducers: {
    saveCheckoutDraft(_state, action: PayloadAction<CheckoutDraft>) {
      return action.payload
    },
    patchCheckoutDraft(
      state,
      action: PayloadAction<{
        delivery?: Partial<DeliveryForm>
        installments?: string
        acceptedTerms?: boolean
        acceptedPersonalData?: boolean
      }>,
    ) {
      const current = state ?? {
        delivery: {
          country: 'CO',
          recipientName: '',
          customerEmail: '',
          phone: '',
          legalId: '',
          legalIdType: 'CC' as const,
          addressLine: '',
          city: '',
          department: '',
          postalCode: '',
          deliveryInstructions: '',
        },
        installments: '1',
        acceptedTerms: false,
        acceptedPersonalData: false,
      }
      return {
        ...current,
        ...action.payload,
        delivery: { ...current.delivery, ...action.payload.delivery },
      }
    },
    clearCheckoutDraft() {
      return null
    },
  },
})

export const { saveCheckoutDraft, patchCheckoutDraft, clearCheckoutDraft } =
  checkoutDraftSlice.actions
export default checkoutDraftSlice.reducer
