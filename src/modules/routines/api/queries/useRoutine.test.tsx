import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchRoutine = vi.fn()
vi.mock('../actions/fetchRoutine', () => ({
  fetchRoutine: (...args: unknown[]) => fetchRoutine(...args),
}))

const { useRoutine } = await import('./useRoutine')

describe('useRoutine', () => {
  beforeEach(() => {
    fetchRoutine.mockReset()
    fetchRoutine.mockResolvedValue({ id: 'r1', name: 'Push day', routine_exercises: [] })
  })

  it('fetches the routine for the given id', async () => {
    const { result } = renderHook(() => useRoutine('r1'), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.data).toMatchObject({ name: 'Push day' }))
    expect(fetchRoutine).toHaveBeenCalledWith('r1')
  })

  it('does not fire without an id, so a bad route does not query for undefined', () => {
    renderHook(() => useRoutine(undefined), { wrapper: withProviders() })
    expect(fetchRoutine).not.toHaveBeenCalled()
  })
})
