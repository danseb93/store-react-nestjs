import { jest } from '@jest/globals'
import { ApiRequestError, apiGet, apiPatch, apiPost } from './api-client'

function response(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as Response
}

describe('shared API client', () => {
  const fetchMock = jest.fn<(...args: Parameters<typeof fetch>) => ReturnType<typeof fetch>>()

  beforeEach(() => {
    fetchMock.mockReset()
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      writable: true,
      value: fetchMock,
    })
  })

  afterEach(() => {
    fetchMock.mockReset()
  })

  it('encodes query parameters and returns a successful GET response', async () => {
    fetchMock.mockResolvedValue(response({ success: true }))
    const controller = new AbortController()

    await expect(
      apiGet('/products', { name: 'blue mug', page: 2, empty: undefined }, controller.signal),
    ).resolves.toEqual({ success: true })
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/products\?name=blue\+mug&page=2$/),
      expect.objectContaining({
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      }),
    )
  })

  it('sends JSON requests for POST and PATCH', async () => {
    fetchMock.mockResolvedValueOnce(response({ id: 'created' }))
      .mockResolvedValueOnce(response({ id: 'updated' }))
    const body = { name: 'Ada' }

    await expect(apiPost('/users', body)).resolves.toEqual({ id: 'created' })
    await expect(apiPatch('/users/1', body)).resolves.toEqual({ id: 'updated' })
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/\/users$/),
      expect.objectContaining({
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/users\/1$/),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify(body) }),
    )
  })

  it('provides API error messages for strings, validation arrays, and fallback payloads', async () => {
    fetchMock.mockResolvedValueOnce(response({ message: 'Not found' }, 404))
      .mockResolvedValueOnce(response({ message: ['Name is required', 'Invalid email'] }, 400))
      .mockResolvedValueOnce(response({ message: 9 }, 503))
      .mockResolvedValueOnce(response({ message: 9 }, 503))

    await expect(apiGet('/missing')).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Not found',
      status: 404,
    })
    await expect(apiPost('/users', {})).rejects.toMatchObject({
      message: 'Name is required Invalid email',
      status: 400,
    })
    await expect(apiPatch('/users/1', {})).rejects.toBeInstanceOf(ApiRequestError)
    await expect(apiGet('/unavailable')).rejects.toMatchObject({
      message: 'La solicitud a la API falló (503).',
      status: 503,
    })
  })
})
