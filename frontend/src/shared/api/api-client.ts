type QueryValue = string | number | undefined

export class ApiRequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
  }
}

const API_BASE_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:3000/api/v1')
  .replace(/\/+$/, '')

function getErrorMessage(payload: unknown, status: number): string {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof payload.message === 'string'
  ) {
    return payload.message
  }

  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    Array.isArray(payload.message) &&
    payload.message.every((message) => typeof message === 'string')
  ) {
    return payload.message.join(' ')
  }

  return `La solicitud a la API falló (${status}).`
}

export async function apiGet<T>(
  path: string,
  query: Record<string, QueryValue> = {},
  signal?: AbortSignal,
): Promise<T> {
  const searchParams = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, String(value))
  })

  const queryString = searchParams.toString()
  const response = await fetch(
    `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`,
    {
      headers: { Accept: 'application/json' },
      signal,
    },
  )
  const payload: unknown = await response.json()

  if (!response.ok) {
    throw new ApiRequestError(getErrorMessage(payload, response.status), response.status)
  }

  return payload as T
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  })
  const payload: unknown = await response.json()

  if (!response.ok) {
    throw new ApiRequestError(getErrorMessage(payload, response.status), response.status)
  }

  return payload as T
}

export async function apiPatch<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal,
  })
  const payload: unknown = await response.json()

  if (!response.ok) {
    throw new ApiRequestError(getErrorMessage(payload, response.status), response.status)
  }

  return payload as T
}
