import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'
import type { PerformedExercise } from '../utils/syncDraft'

const useRoutine = vi.fn()
const mutate = vi.fn()
vi.mock('../api/queries/useRoutine', () => ({ useRoutine: () => useRoutine() }))
vi.mock('../api/mutations/useSaveRoutine', () => ({
  useSaveRoutine: () => ({ mutate, isPending: false, isError: false }),
}))

const { useSyncRoutine } = await import('./useSyncRoutine')

const routine = (exerciseIds: string[]) => ({
  id: 'r1',
  name: 'Push',
  description: null,
  target_day: null,
  routine_exercises: exerciseIds.map((exerciseId, i) => ({
    id: `re${i}`,
    exercise_id: exerciseId,
    rest_seconds: 90,
    notes: null,
    exercise: { name: exerciseId, tracking_format: 'weight_reps' },
    routine_sets: [
      {
        id: `rs${i}`,
        target_reps: 8,
        target_weight: '60',
        target_seconds: null,
        is_warmup: false,
        rest_seconds: 90,
      },
    ],
  })),
})

const performed = (specs: { id: string | null; sets: number }[]): PerformedExercise[] =>
  specs.map((spec) => ({
    exercise_id: spec.id,
    name: spec.id ?? 'gone',
    tracking_format: 'weight_reps',
    sets: Array.from({ length: spec.sets }, () => ({ rest_seconds: 90 })),
  }))

const render = (
  perf: PerformedExercise[],
  onCreated?: (routine: { id: string; name: string }) => void,
) => renderHook(() => useSyncRoutine('r1', perf, onCreated), { wrapper: withProviders() })

beforeEach(() => {
  vi.clearAllMocks()
  useRoutine.mockReturnValue({ data: routine(['a']) })
})

describe('useSyncRoutine', () => {
  it('offers nothing when the session followed the plan', () => {
    expect(render(performed([{ id: 'a', sets: 1 }])).result.current.differs).toBe(false)
  })

  it('offers when the session differed', () => {
    expect(
      render(
        performed([
          { id: 'a', sets: 1 },
          { id: 'b', sets: 3 },
        ]),
      ).result.current.differs,
    ).toBe(true)
  })

  it('offers nothing before the routine has loaded', () => {
    useRoutine.mockReturnValue({ data: undefined })
    expect(render(performed([{ id: 'b', sets: 1 }])).result.current.differs).toBe(false)
  })

  it('updates the routine in place, keeping its id', async () => {
    const { result } = render(performed([{ id: 'a', sets: 3 }]))

    act(() => result.current.update())

    expect(mutate.mock.calls[0][0].id).toBe('r1')
    expect(mutate.mock.calls[0][0].draft.exercises[0].sets).toHaveLength(3)
  })

  it('keeps the planned target when the set count grows', () => {
    const { result } = render(performed([{ id: 'a', sets: 2 }]))

    act(() => result.current.update())

    const sets = mutate.mock.calls[0][0].draft.exercises[0].sets
    expect(sets.map((set: { target_weight: number }) => set.target_weight)).toEqual([60, 60])
  })

  it('saves a copy under a new name, with no id so the original is untouched', () => {
    const { result } = render(performed([{ id: 'a', sets: 3 }]))

    act(() => result.current.saveAsNew('Push B'))

    expect(mutate.mock.calls[0][0].id).toBeUndefined()
    expect(mutate.mock.calls[0][0].draft.name).toBe('Push B')
  })

  it('stops offering once it has been accepted', async () => {
    mutate.mockImplementation((_vars, options) => options?.onSuccess?.('r1'))
    const { result } = render(performed([{ id: 'a', sets: 3 }]))

    act(() => result.current.update())

    await waitFor(() => expect(result.current.saved).toBe('updated'))
    expect(result.current.differs).toBe(false)
  })
})

describe('refusing to empty a routine', () => {
  it('will not write a routine with no exercises', () => {
    const { result } = render(performed([{ id: null, sets: 2 }]))

    act(() => result.current.update())
    act(() => result.current.saveAsNew('Push B'))

    expect(mutate).not.toHaveBeenCalled()
  })

  it('does not offer in that case either', () => {
    expect(render(performed([{ id: null, sets: 2 }])).result.current.differs).toBe(false)
  })
})

describe('reporting what it created', () => {
  it('names the new routine, so whoever asked can follow it', () => {
    mutate.mockImplementation((_vars, options) => options?.onSuccess?.('r2'))
    const onCreated = vi.fn()
    const { result } = render(performed([{ id: 'a', sets: 3 }]), onCreated)

    act(() => result.current.saveAsNew('Push B'))

    expect(onCreated).toHaveBeenCalledWith({ id: 'r2', name: 'Push B' })
  })

  it('says nothing when the routine was updated rather than created', () => {
    mutate.mockImplementation((_vars, options) => options?.onSuccess?.('r1'))
    const onCreated = vi.fn()
    const { result } = render(performed([{ id: 'a', sets: 3 }]), onCreated)

    act(() => result.current.update())

    expect(onCreated).not.toHaveBeenCalled()
  })
})
