import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { WorkoutSet } from '../api/types'
import { useSetEditor } from './useSetEditor'

const set = (over: Record<string, unknown> = {}) =>
  ({ id: 's1', weight: '60.00', reps: 8, seconds: null, ...over }) as unknown as WorkoutSet

const setup = (row = set()) => {
  const commit = vi.fn()
  return { commit, ...renderHook(() => useSetEditor(row, commit)) }
}

describe('useSetEditor', () => {
  it('starts from the saved values, with a numeric weight', () => {
    expect(setup().result.current.draft).toEqual({ weight: 60, reps: 8, seconds: null })
  })

  it('writes nothing while typing', () => {
    const { commit, result } = setup()
    act(() => result.current.setField('reps', 1))
    act(() => result.current.setField('reps', 12))
    expect(commit).not.toHaveBeenCalled()
  })

  it('writes on blur, once, with only the field that changed', () => {
    const { commit, result } = setup()
    act(() => result.current.setField('reps', 12))
    act(() => result.current.commitField('reps'))
    expect(commit).toHaveBeenCalledExactlyOnceWith({ reps: 12 })
  })

  it('stays silent when blurred without an edit', () => {
    const { commit, result } = setup()
    act(() => result.current.commitField('reps'))
    expect(commit).not.toHaveBeenCalled()
  })

  it('compares weight numerically, so 60 does not look different from "60.00"', () => {
    const { commit, result } = setup()
    act(() => result.current.setField('weight', 60))
    act(() => result.current.commitField('weight'))
    expect(commit).not.toHaveBeenCalled()
  })

  it('writes a cleared field as null rather than zero', () => {
    const { commit, result } = setup()
    act(() => result.current.setField('reps', null))
    act(() => result.current.commitField('reps'))
    expect(commit).toHaveBeenCalledWith({ reps: null })
  })

  it('keeps what is being typed when the same row arrives again', () => {
    const row = set()
    const commit = vi.fn()
    const { result, rerender } = renderHook(({ s }) => useSetEditor(s, commit), {
      initialProps: { s: row },
    })

    act(() => result.current.setField('weight', 65))
    // A refetch hands back an equivalent object for the same set.
    rerender({ s: set() })

    expect(result.current.draft.weight).toBe(65)
  })
})
