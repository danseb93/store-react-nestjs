import { EncryptJWT, importSPKI } from 'jose'
import {
  apiGet,
  apiPatch,
  apiPost,
  ApiRequestError,
} from '../../../shared/api/api-client'
import { checkoutConfig } from '../config/checkout.config'
import type {
  AcceptanceResponse,
  CheckoutQuoteResponse,
  CreateTransactionResponse,
  GetTransactionResponse,
  TokenizationKeyResponse,
  TokenizedCardResponse,
  UserResponse,
} from '../interfaces/checkout-api.interface'
import type {
  CardDetails,
  CheckoutQuote,
  CreateTransactionPayload,
  CreateCustomerProfile,
  Transaction,
  WompiAcceptance,
} from '../types/checkout.types'

export async function saveCheckoutUser(
  profile: CreateCustomerProfile,
): Promise<string> {
  const normalizedEmail = profile.email.trim().toLowerCase()
  let existingId: string | null = null

  try {
    const existing = await apiGet<UserResponse>('/users/by-email', {
      email: normalizedEmail,
    })
    if (!existing.success || !existing.data?.id) {
      throw new Error('La API no devolvió el perfil del cliente.')
    }
    existingId = existing.data.id
  } catch (error: unknown) {
    if (!(error instanceof ApiRequestError) || error.status !== 404) throw error
  }

  const body: CreateCustomerProfile = {
    ...profile,
    email: normalizedEmail,
  }
  const response = existingId
    ? await apiPatch<UserResponse>(`/users/${encodeURIComponent(existingId)}`, body)
    : await apiPost<UserResponse>('/users', body)

  if (!response.success || !response.data?.id) {
    throw new Error('La API no devolvió el perfil del cliente guardado.')
  }

  return response.data.id
}

function getWompiPublicKey(): string {
  if (!checkoutConfig.wompiPublicKey) {
    throw new Error('Configura VITE_WOMPI_PUBLIC_KEY en frontend/.env.')
  }

  return checkoutConfig.wompiPublicKey
}

export async function getWompiAcceptance(
  signal: AbortSignal,
): Promise<WompiAcceptance> {
  const configuredPublicKey = getWompiPublicKey()
  const response = await apiGet<AcceptanceResponse>(
    '/transactions/acceptance',
    {},
    signal,
  )

  if (!response.success || !response.data?.publicKey) {
    throw new Error('La API no devolvió la configuración de aceptación de Wompi.')
  }
  if (response.data.publicKey !== configuredPublicKey) {
    throw new Error(
      'VITE_WOMPI_PUBLIC_KEY no coincide con la llave pública configurada en el backend.',
    )
  }

  return response.data
}

export async function tokenizeCard(
  card: CardDetails,
): Promise<string> {
  const keyResponse = await apiGet<TokenizationKeyResponse>(
    '/transactions/tokenization-key',
  )
  const publicKeyPem = keyResponse.data?.publicKey
  if (!keyResponse.success || typeof publicKeyPem !== 'string' || !publicKeyPem) {
    throw new Error('La API no devolvió la llave de tokenización de Wompi.')
  }

  const encryptionKey = await importSPKI(publicKeyPem, 'RSA-OAEP-256')
  const encryptedCard = await new EncryptJWT(card)
    .setProtectedHeader({ alg: 'RSA-OAEP-256', enc: 'A256GCM' })
    .encrypt(encryptionKey)

  const tokenResponse = await apiPost<TokenizedCardResponse>(
    '/transactions/tokenize-card',
    { payload: encryptedCard },
  )
  const token = tokenResponse.data?.token
  if (!tokenResponse.success || typeof token !== 'string' || !token) {
    throw new Error('La API no devolvió el token de la tarjeta.')
  }

  return token
}

export async function createCardTransaction(
  payload: CreateTransactionPayload,
): Promise<Transaction> {
  const response = await apiPost<CreateTransactionResponse>(
    '/transactions',
    payload,
  )

  if (!response.success || !response.data) {
    throw new Error('La API no devolvió la transacción creada.')
  }

  return response.data
}

export async function getCheckoutQuote(
  items: Array<{ productId: string; quantity: number }>,
): Promise<CheckoutQuote> {
  const response = await apiPost<CheckoutQuoteResponse>('/transactions/quote', {
    items,
  })

  if (!response.success || !response.data) {
    throw new Error('La API no devolvió el resumen de la compra.')
  }

  return response.data
}

export async function getTransaction(
  id: string,
  signal: AbortSignal,
): Promise<Transaction> {
  const response = await apiGet<GetTransactionResponse>(
    `/transactions/${encodeURIComponent(id)}`,
    {},
    signal,
  )

  if (!response.success || !response.data) {
    throw new Error('La API no devolvió el estado de la transacción.')
  }

  return response.data
}
