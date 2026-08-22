import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useIncrementalReveal } from './useIncrementalReveal'

describe('useIncrementalReveal', () => {
  it('starts at one step', () => {
    expect(renderHook(() => useIncrementalReveal(100, 24)).result.current.count).toBe(24)
  })

  it('grows a step at a time', () => {
    const { result } = renderHook(() => useIncrementalReveal(100, 24))
    act(() => result.current.revealMore())
    expect(result.current.count).toBe(48)
  })

  it('never reveals past the total', () => {
    const { result } = renderHook(() => useIncrementalReveal(30, 24))
    act(() => result.current.revealMore())
    expect(result.current.count).toBe(30)
    expect(result.current.hasMore).toBe(false)
  })

  it('reports nothing more to show when the list is shorter than a step', () => {
    const { result } = renderHook(() => useIncrementalReveal(10, 24))
    expect(result.current.count).toBe(10)
    expect(result.current.hasMore).toBe(false)
  })

  it('reveals everything at once when asked', () => {
    const { result } = renderHook(() => useIncrementalReveal(873, 24))
    act(() => result.current.revealAll())
    expect(result.current.count).toBe(873)
    expect(result.current.hasMore).toBe(false)
  })

  it('starts over when the list changes, so a new filter does not inherit a long reveal', () => {
    const { result, rerender } = renderHook(({ total }) => useIncrementalReveal(total, 24), {
      initialProps: { total: 873 },
    })
    act(() => result.current.revealAll())
    expect(result.current.count).toBe(873)

    rerender({ total: 40 })
    expect(result.current.count).toBe(24)
  })
})
