import { EncryptJWT, importSPKI } from 'jose'
import {
  apiGet,
  apiPatch,
  apiPost,
  ApiRequestError,
} from '../../../shared/api/api-client'
import type {
  AcceptanceResponse,
  CheckoutQuoteResponse,
  CreateTransactionResponse,
  GetTransactionResponse,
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

const WOMPI_API_URL = (
  import.meta.env.VITE_WOMPI_API_URL || 'https://sandbox.wompi.co/v1'
).replace(/\/+$/, '')
const WOMPI_PUBLIC_KEY = import.meta.env.VITE_WOMPI_PUBLIC_KEY?.trim()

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
  if (!WOMPI_PUBLIC_KEY) {
    throw new Error('Configura VITE_WOMPI_PUBLIC_KEY en frontend/.env.')
  }

  return WOMPI_PUBLIC_KEY
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readRecord(value: unknown, description: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`Wompi devolvió una respuesta inválida al ${description}.`)
  }

  return value
}

function readString(value: unknown, description: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Wompi devolvió una respuesta inválida al ${description}.`)
  }

  return value
}

async function requestWompi(
  path: string,
  init: RequestInit,
  description: string,
): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${WOMPI_API_URL}${path}`, {
      ...init,
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    throw new Error(`No fue posible conectar con Wompi para ${description}.`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error(`Wompi devolvió una respuesta inválida al ${description}.`)
  }

  if (!response.ok) {
    throw new Error(`Wompi no pudo ${description} (HTTP ${response.status}).`)
  }

  return payload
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
  const merchantPublicKey = getWompiPublicKey()
  const authorization = `Bearer ${merchantPublicKey}`
  const keyPayload = await requestWompi(
    '/tokens/keys/tokenization',
    {
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json',
      },
    },
    'obtener la llave de tokenización',
  )
  const keyData = readRecord(readRecord(keyPayload, 'leer la llave').data, 'leer la llave')
  const publicKeyPem = readString(keyData.publicKey, 'leer la llave de tokenización')
  const encryptionKey = await importSPKI(publicKeyPem, 'RSA-OAEP-256')
  const encryptedCard = await new EncryptJWT(card)
    .setProtectedHeader({ alg: 'RSA-OAEP-256', enc: 'A256GCM' })
    .encrypt(encryptionKey)

  const tokenPayload = await requestWompi(
    '/tokens/cards',
    {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ payload: encryptedCard }),
    },
    'tokenizar la tarjeta',
  )
  const tokenData = readRecord(
    readRecord(tokenPayload, 'leer el token de tarjeta').data,
    'leer el token de tarjeta',
  )

  return readString(tokenData.id, 'leer el token de tarjeta')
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
