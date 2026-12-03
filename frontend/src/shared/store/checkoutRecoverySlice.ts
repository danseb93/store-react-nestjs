import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface CheckoutRecovery {
  transactionId: string
  idempotencyKey: string
}

const recoverySlice = createSlice({
  name: 'checkoutRecovery',
  initialState: null as CheckoutRecovery | null,
  reducers: {
    saveCheckoutRecovery(_state, action: PayloadAction<CheckoutRecovery>) {
      return action.payload
    },
    clearCheckoutRecovery() {
      return null
    },
  },
})

export const { saveCheckoutRecovery, clearCheckoutRecovery } =
  recoverySlice.actions
export default recoverySlice.reducer
