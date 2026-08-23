import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useElapsed } from './useElapsed'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-08-23T10:30:00Z'))
})
afterEach(() => vi.useRealTimers())

describe('useElapsed', () => {
  it('counts from the timestamp, so a workout opened late is already long', () => {
    expect(renderHook(() => useElapsed('2026-08-23T10:00:00Z')).result.current).toBe(1800)
  })

  it('ticks as time passes', () => {
    const { result } = renderHook(() => useElapsed('2026-08-23T10:30:00Z'))
    expect(result.current).toBe(0)

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current).toBe(3)
  })

  it('loses nothing while the tab sleeps', () => {
    const { result } = renderHook(() => useElapsed('2026-08-23T10:30:00Z'))

    // Ten minutes asleep, then one interval fires on waking -- which moves the clock a second more.
    vi.setSystemTime(new Date('2026-08-23T10:40:00Z'))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe(601)
  })

  it('holds still when it is not live, which is what a finished workout is', () => {
    const { result } = renderHook(() => useElapsed('2026-08-23T10:00:00Z', false))

    vi.setSystemTime(new Date('2026-08-23T11:00:00Z'))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe(1800)
  })

  it('is zero rather than NaN without a usable timestamp', () => {
    expect(renderHook(() => useElapsed(null)).result.current).toBe(0)
    expect(renderHook(() => useElapsed('nonsense')).result.current).toBe(0)
  })
})
