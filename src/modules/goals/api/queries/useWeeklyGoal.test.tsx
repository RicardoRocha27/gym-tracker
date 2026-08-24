import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchWeeklyGoal = vi.fn()
vi.mock('../actions/fetchWeeklyGoal', () => ({ fetchWeeklyGoal: () => fetchWeeklyGoal() }))

const { useWeeklyGoal } = await import('./useWeeklyGoal')

beforeEach(() => fetchWeeklyGoal.mockReset())

describe('useWeeklyGoal', () => {
  it('reads the goal that is set', async () => {
    fetchWeeklyGoal.mockResolvedValue({ id: 'g1', target: 4, pausedAt: null })
    const { result } = renderHook(() => useWeeklyGoal(), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.data).toMatchObject({ target: 4 }))
  })

  it('reads null when none is set, which is not an error', async () => {
    fetchWeeklyGoal.mockResolvedValue(null)
    const { result } = renderHook(() => useWeeklyGoal(), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeNull()
  })
})
