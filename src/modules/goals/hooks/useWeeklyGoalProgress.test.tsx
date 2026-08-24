import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const useWeeklyGoal = vi.fn()
const useWorkoutsInWeek = vi.fn()
const saveMutate = vi.fn()
const pauseMutate = vi.fn()

vi.mock('../api/queries/useWeeklyGoal', () => ({ useWeeklyGoal: () => useWeeklyGoal() }))
vi.mock('../api/queries/useWorkoutsInWeek', () => ({
  useWorkoutsInWeek: (...args: unknown[]) => useWorkoutsInWeek(...args),
}))
vi.mock('../api/mutations/useSaveWeeklyGoal', () => ({
  useSaveWeeklyGoal: () => ({ mutate: saveMutate, isPending: false, isError: false }),
}))
vi.mock('../api/mutations/useSetGoalPaused', () => ({
  useSetGoalPaused: () => ({ mutate: pauseMutate, isPending: false, isError: false }),
}))

const { useWeeklyGoalProgress } = await import('./useWeeklyGoalProgress')

// Wednesday 26 August 2026.
const wednesday = new Date(2026, 7, 26, 12)

const render = () =>
  renderHook(() => useWeeklyGoalProgress(wednesday), { wrapper: withProviders() })

beforeEach(() => {
  vi.clearAllMocks()
  useWeeklyGoal.mockReturnValue({
    data: { id: 'g1', target: 4, pausedAt: null },
    isPending: false,
  })
  useWorkoutsInWeek.mockReturnValue({ data: 2, isPending: false })
})

describe('useWeeklyGoalProgress', () => {
  it('counts this week against the target', () => {
    const { result } = render()
    expect(result.current).toMatchObject({ done: 2, target: 4, remaining: 2, met: false })
  })

  it('asks for the count over this Monday-to-Monday week', () => {
    render()
    const asked = useWorkoutsInWeek.mock.calls[0][0]
    expect(new Date(asked.from).getDate()).toBe(24)
  })

  it('knows when the target is met', () => {
    useWorkoutsInWeek.mockReturnValue({ data: 4, isPending: false })
    expect(render().result.current).toMatchObject({ met: true, remaining: 0 })
  })

  it('caps the bar when the target is beaten, without hiding that it was', () => {
    useWorkoutsInWeek.mockReturnValue({ data: 7, isPending: false })
    const { result } = render()

    expect(result.current.fraction).toBe(1)
    expect(result.current.done).toBe(7)
    expect(result.current.met).toBe(true)
  })

  it('has no progress and no target when no goal is set', () => {
    useWeeklyGoal.mockReturnValue({ data: null, isPending: false })
    const { result } = render()

    expect(result.current).toMatchObject({ target: 0, fraction: 0, met: false })
    expect(result.current.goal).toBeNull()
  })

  it('reports a paused goal as paused, keeping its target', () => {
    useWeeklyGoal.mockReturnValue({
      data: { id: 'g1', target: 4, pausedAt: '2026-08-20T10:00:00Z' },
      isPending: false,
    })
    const { result } = render()

    expect(result.current.paused).toBe(true)
    expect(result.current.target).toBe(4)
  })

  it('counts the days still to come, today included', () => {
    expect(render().result.current.daysLeft).toBe(5)
  })

  it('saves a revised target', () => {
    const { result } = render()
    act(() => result.current.setTarget(5))
    expect(saveMutate).toHaveBeenCalledWith(5)
  })

  it('pauses the goal it has', () => {
    const { result } = render()
    act(() => result.current.setPaused(true))
    expect(pauseMutate).toHaveBeenCalledWith({ id: 'g1', paused: true })
  })

  it('cannot pause what does not exist', () => {
    useWeeklyGoal.mockReturnValue({ data: null, isPending: false })
    const { result } = render()

    act(() => result.current.setPaused(true))
    expect(pauseMutate).not.toHaveBeenCalled()
  })
})
