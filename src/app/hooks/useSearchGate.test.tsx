import { act, renderHook, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiGet } from '../server/api'
import useMapDisplay, { SearchFilters } from './useMapDisplay'
import useSearchGate from './useSearchGate'

vi.mock('../server/api', () => ({ apiGet: vi.fn() }))

const storageKey = 'anonymous-search-count'
const mockApiGet = vi.mocked(apiGet)

function useGatedListings(filters?: SearchFilters, skip = false, signedIn = false) {
  const gate = useSearchGate(signedIn)
  const display = useMapDisplay(filters, undefined, { skip, canFetch: gate.canFetch })
  return { ...gate, ...display }
}

describe('search signup gate', () => {
  beforeEach(() => {
    localStorage.clear()
    mockApiGet.mockReset()
    mockApiGet.mockResolvedValue({ total: 41, bundle: [] })
  })

  it('counts actual searches, prompts once at three, and blocks after the tenth without clearing results', async () => {
    const { result, rerender } = renderHook(
      ({ filters }) => useGatedListings(filters),
      { initialProps: { filters: { minPrice: 0 } }, wrapper: StrictMode }
    )
    await waitFor(() => expect(result.current.total).toBe(41))
    expect(mockApiGet).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(storageKey)).toBeNull()

    for (let search = 1; search <= 10; search++) {
      rerender({ filters: { minPrice: search * 100_000 } })
      await waitFor(() => expect(mockApiGet).toHaveBeenCalledTimes(search + 1))
      expect(result.current.promptOpen).toBe(search === 3)
      expect(result.current.locked).toBe(search === 10)
      if (search === 3) act(() => result.current.dismissPrompt())
    }

    rerender({ filters: { minPrice: 1_100_000 } })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(mockApiGet).toHaveBeenCalledTimes(11)
    expect(result.current.total).toBe(41)
    expect(localStorage.getItem(storageKey)).toBe('10')
  })

  it('does not count hydrated filters as a search and remembers the prompt across mounts', async () => {
    localStorage.setItem(storageKey, '3')
    const hydratedFilters = { minBeds: 2 }
    const { result, rerender } = renderHook(({ hydrating }) =>
      useGatedListings(hydrating ? undefined : hydratedFilters, hydrating),
      { initialProps: { hydrating: true } }
    )
    expect(mockApiGet).not.toHaveBeenCalled()
    rerender({ hydrating: false })
    await waitFor(() => expect(result.current.total).toBe(41))
    expect(mockApiGet).toHaveBeenCalledTimes(1)
    expect(mockApiGet).toHaveBeenCalledWith('/listings', expect.objectContaining({ 'BedroomsTotal.gte': 2 }))
    expect(result.current.promptOpen).toBe(false)
    expect(localStorage.getItem(storageKey)).toBe('3')
  })

  it('blocks a new page at the persisted limit and unlocks when the visitor signs in', async () => {
    localStorage.setItem(storageKey, '10')
    const { result, rerender } = renderHook(({ signedIn }) =>
      useGatedListings(undefined, false, signedIn),
      { initialProps: { signedIn: false } }
    )
    expect(result.current.locked).toBe(true)
    expect(mockApiGet).not.toHaveBeenCalled()

    rerender({ signedIn: true })
    await waitFor(() => expect(result.current.total).toBe(41))
    expect(result.current.locked).toBe(false)
    expect(mockApiGet).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(storageKey)).toBe('10')
  })

  it('applies a lock reached in another tab', () => {
    const { result } = renderHook(() => useSearchGate(false))
    expect(result.current.locked).toBe(false)
    act(() => {
      localStorage.setItem(storageKey, '10')
      window.dispatchEvent(new StorageEvent('storage', { key: storageKey }))
    })
    expect(result.current.locked).toBe(true)
    act(() => expect(result.current.canFetch(false)).toBe(false))
  })

  it('counts in memory if local storage rejects writes', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError')
    })
    try {
      const { result } = renderHook(() => useSearchGate(false))
      act(() => {
        for (let search = 0; search < 3; search++) {
          expect(result.current.canFetch(false)).toBe(true)
        }
      })
      expect(result.current.promptOpen).toBe(true)
    } finally {
      setItem.mockRestore()
    }
  })
})
