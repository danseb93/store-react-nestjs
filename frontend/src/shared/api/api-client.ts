type QueryValue = string | number | undefined

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1')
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
    throw new Error(getErrorMessage(payload, response.status))
  }

  return payload as T
}
