import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchWorkout = vi.fn()
vi.mock('../actions/fetchWorkout', () => ({
  fetchWorkout: (...args: unknown[]) => fetchWorkout(...args),
}))

const { useWorkout } = await import('./useWorkout')

beforeEach(() => {
  fetchWorkout.mockReset()
  fetchWorkout.mockResolvedValue({ id: 'w1' })
})

describe('useWorkout', () => {
  it('reads the workout with the given id', async () => {
    const { result } = renderHook(() => useWorkout('w1'), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.data).toEqual({ id: 'w1' }))
    expect(fetchWorkout).toHaveBeenCalledWith('w1')
  })

  it('does not ask without an id, which is what an unresolved route param is', () => {
    renderHook(() => useWorkout(undefined), { wrapper: withProviders() })
    expect(fetchWorkout).not.toHaveBeenCalled()
  })
})
