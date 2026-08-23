import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { useRestTimer } from './useRestTimer'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-08-23T10:00:00Z'))
  localStorage.clear()
})
afterEach(() => vi.useRealTimers())

/** A workout with one exercise resting `rest` seconds, whose set was completed at `completedAt`. */
const resting = (completedAt: string | null, rest: number | null = 90, setId = 's1') =>
  ({
    id: 'w1',
    workout_exercises: [
      {
        id: 'e1',
        exercise_name: 'Bench',
        rest_seconds: rest,
        workout_sets: [{ id: setId, completed_at: completedAt }],
      },
    ],
  }) as unknown as WorkoutDetail

describe('useRestTimer', () => {
  it('rests nothing until a set is completed', () => {
    expect(renderHook(() => useRestTimer(resting(null))).result.current.rest).toBeNull()
  })

  it('counts down from when the set was completed', () => {
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    expect(result.current.rest).toMatchObject({ remaining: 90, total: 90, label: 'Bench' })

    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(result.current.rest?.remaining).toBe(80)
  })

  it('is already running on a first render, because the rest is in the workout', () => {
    // What a cold load looks like: the set was completed 30s ago, by a session that is gone.
    vi.setSystemTime(new Date('2026-08-23T10:00:30Z'))
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    expect(result.current.rest?.remaining).toBe(60)
  })

  it('loses no time while the tab sleeps', () => {
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))

    // The phone locked for a minute; one interval fired on waking.
    vi.setSystemTime(new Date('2026-08-23T10:01:00Z'))
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.rest?.remaining).toBe(29)
  })

  it('holds at zero when done, so looking up after the set still shows it ran', () => {
    vi.setSystemTime(new Date('2026-08-23T10:01:35Z'))
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    expect(result.current.rest).toMatchObject({ remaining: 0, done: true })
  })

  it('is gone from a workout picked up much later, rather than showing a stale rest', () => {
    vi.setSystemTime(new Date('2026-08-23T11:00:00Z'))
    expect(
      renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z'))).result.current.rest,
    ).toBeNull()
  })

  it('extends by the given seconds', () => {
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    act(() => result.current.extend(30))
    expect(result.current.rest).toMatchObject({ remaining: 120, total: 120 })
  })

  it('dismisses the rest without touching the set', () => {
    const workout = resting('2026-08-23T10:00:00Z')
    const { result } = renderHook(() => useRestTimer(workout))
    act(() => result.current.dismiss())
    expect(result.current.rest).toBeNull()
  })

  it('keeps a dismissal across a reload, so a skipped rest does not come back', () => {
    const workout = resting('2026-08-23T10:00:00Z')
    const first = renderHook(() => useRestTimer(workout))
    act(() => first.result.current.dismiss())
    first.unmount()

    expect(renderHook(() => useRestTimer(workout)).result.current.rest).toBeNull()
  })

  it('gives the next set a clean rest, ignoring the last one that was skipped', () => {
    const first = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    act(() => first.result.current.dismiss())
    first.unmount()

    const { result } = renderHook(() =>
      useRestTimer(resting('2026-08-23T10:00:00Z', 90, 'a-later-set')),
    )
    expect(result.current.rest).toMatchObject({ remaining: 90, done: false })
  })

  it('survives storage it cannot read', () => {
    localStorage.setItem('gym-tracker.rest', 'not json')
    const { result } = renderHook(() => useRestTimer(resting('2026-08-23T10:00:00Z')))
    expect(result.current.rest?.remaining).toBe(90)
  })
})
