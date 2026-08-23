import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNow } from './useNow'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useNow', () => {
  it('starts at the current time', () => {
    vi.setSystemTime(new Date('2026-08-23T10:00:00Z'))
    expect(renderHook(() => useNow()).result.current).toBe(Date.parse('2026-08-23T10:00:00Z'))
  })

  it('advances on each tick', () => {
    vi.setSystemTime(new Date('2026-08-23T10:00:00Z'))
    const { result } = renderHook(() => useNow(1000))

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(result.current).toBe(Date.parse('2026-08-23T10:00:02Z'))
  })

  it('reads the clock rather than counting ticks, so sleeping loses no time', () => {
    vi.setSystemTime(new Date('2026-08-23T10:00:00Z'))
    const { result } = renderHook(() => useNow(1000))

    // The tab was asleep: the clock moved five minutes, one interval fired.
    vi.setSystemTime(new Date('2026-08-23T10:05:00Z'))
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current).toBe(Date.parse('2026-08-23T10:05:01Z'))
  })

  it('does not tick when disabled, so an idle screen is not re-rendering every second', () => {
    vi.setSystemTime(new Date('2026-08-23T10:00:00Z'))
    const { result } = renderHook(() => useNow(1000, false))

    act(() => {
      vi.advanceTimersByTime(5000)
    })

    expect(result.current).toBe(Date.parse('2026-08-23T10:00:00Z'))
  })

  it('stops ticking on unmount', () => {
    const clear = vi.spyOn(globalThis, 'clearInterval')
    renderHook(() => useNow()).unmount()
    expect(clear).toHaveBeenCalled()
  })
})
