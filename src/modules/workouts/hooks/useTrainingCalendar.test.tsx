import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const useTrainedDays = vi.fn()
vi.mock('../api/queries/useTrainedDays', () => ({
  useTrainedDays: (...args: unknown[]) => useTrainedDays(...args),
}))

const { useTrainingCalendar } = await import('./useTrainingCalendar')

// A local instant, which is how the reader experienced the session.
const at = (year: number, month: number, day: number, hour = 10) =>
  new Date(year, month - 1, day, hour).toISOString()

const today = new Date(2026, 7, 24, 12)

beforeEach(() => {
  vi.clearAllMocks()
  useTrainedDays.mockReturnValue({
    days: [
      { workoutId: 'w1', startedAt: at(2026, 8, 3), routineName: 'Push' },
      { workoutId: 'w2', startedAt: at(2026, 8, 23, 23), routineName: 'Pull' },
    ],
    isPending: false,
  })
})

const render = () => renderHook(() => useTrainingCalendar(today), { wrapper: withProviders() })

describe('useTrainingCalendar', () => {
  it('opens on the current month', () => {
    const { result } = render()
    expect(result.current).toMatchObject({ year: 2026, month: 8 })
  })

  it('marks the days that were trained', () => {
    const { result } = render()
    expect([...result.current.byDay.keys()].sort()).toEqual(['2026-08-03', '2026-08-23'])
  })

  it('marks a late-evening session on that evening', () => {
    // 23:30 local. Read through UTC it could land on the 24th.
    const { result } = render()
    expect(result.current.byDay.get('2026-08-23')).toHaveLength(1)
  })

  it('counts the days trained in the month, not the workouts', () => {
    useTrainedDays.mockReturnValue({
      days: [
        { workoutId: 'w1', startedAt: at(2026, 8, 3), routineName: 'Push' },
        { workoutId: 'w2', startedAt: at(2026, 8, 3, 18), routineName: 'Pull' },
      ],
      isPending: false,
    })
    const { result } = render()

    expect(result.current.byDay.get('2026-08-03')).toHaveLength(2)
    expect(result.current.trainedThisMonth).toBe(1)
  })

  it('does not count a trained day from a neighbouring month shown at the edge', () => {
    useTrainedDays.mockReturnValue({
      days: [{ workoutId: 'w1', startedAt: at(2026, 7, 30), routineName: 'Push' }],
      isPending: false,
    })
    const { result } = render()

    expect(result.current.trainedThisMonth).toBe(0)
  })

  it('pages back a month and asks for that span', () => {
    const { result } = render()

    act(() => result.current.goBack())

    expect(result.current).toMatchObject({ year: 2026, month: 7 })
    const asked = useTrainedDays.mock.calls.at(-1)?.[0]
    expect(new Date(asked.from).getFullYear()).toBe(2026)
  })

  it('will not page past the current month, where there is nothing to see', () => {
    const { result } = render()
    expect(result.current.canGoForward).toBe(false)

    act(() => result.current.goBack())
    expect(result.current.canGoForward).toBe(true)
  })

  it('knows which day is today, so it can be marked', () => {
    expect(render().result.current.todayKey).toBe('2026-08-24')
  })

  it('crosses a year boundary going back from January', () => {
    const { result } = renderHook(() => useTrainingCalendar(new Date(2026, 0, 15)), {
      wrapper: withProviders(),
    })

    act(() => result.current.goBack())
    expect(result.current).toMatchObject({ year: 2025, month: 12 })
  })
})
