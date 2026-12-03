import { act, renderHook, waitFor } from '@testing-library/react'
import { jest } from '@jest/globals'
import type { WompiAcceptance } from '../types/checkout.types'

const getWompiAcceptance =
  jest.fn<(...args: unknown[]) => Promise<WompiAcceptance>>()
await jest.unstable_mockModule('../services/checkout.service', () => ({
  getWompiAcceptance,
}))
const { useCheckoutAcceptance } = await import('./useCheckoutAcceptance')

const acceptance: WompiAcceptance = {
  acceptanceToken: 'acceptance-token',
  acceptanceUrl: 'https://example.test/terms',
  personalDataAuthToken: 'personal-data-token',
  personalDataAuthUrl: 'https://example.test/privacy',
  publicKey: 'pub_test_example',
}

describe('checkout acceptance loading', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getWompiAcceptance.mockResolvedValue(acceptance)
  })

  it('loads acceptance documents and reloads them after a failure', async () => {
    const { result } = renderHook(() => useCheckoutAcceptance())
    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.acceptance).toEqual(acceptance))
    expect(result.current.isLoading).toBe(false)

    getWompiAcceptance.mockRejectedValueOnce(new Error('Acceptance unavailable'))
    act(() => result.current.reload())
    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.error).toBe('Acceptance unavailable'))
    expect(result.current.acceptance).toEqual(acceptance)
    expect(getWompiAcceptance).toHaveBeenCalledTimes(2)
    expect(getWompiAcceptance).toHaveBeenLastCalledWith(expect.any(AbortSignal))
  })
})
