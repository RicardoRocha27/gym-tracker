import { describe, expect, it } from 'vitest'
import type { RoutineDraft } from '../schemas'
import { draftDiffers, type PerformedExercise, syncDraft } from './syncDraft'

const REST = 90

const draft = (
  exercises: { id: string; sets: (number | null)[] }[],
  name = 'Push',
): RoutineDraft => ({
  name,
  description: '',
  target_day: null,
  exercises: exercises.map((exercise, i) => ({
    uid: `u${i}`,
    exercise_id: exercise.id,
    name: `Exercise ${exercise.id}`,
    tracking_format: 'weight_reps',
    rest_seconds: 90,
    notes: '',
    sets: exercise.sets.map((weight, j) => ({
      uid: `u${i}s${j}`,
      target_reps: 8,
      target_weight: weight,
      target_seconds: null,
      is_warmup: false,
      rest_seconds: REST,
    })),
  })),
})

const performed = (
  exercises: { id: string | null; sets: number; rest?: number | null }[],
): PerformedExercise[] =>
  exercises.map((exercise) => ({
    exercise_id: exercise.id,
    name: `Exercise ${exercise.id}`,
    tracking_format: 'weight_reps',
    sets: Array.from({ length: exercise.sets }, () => ({
      rest_seconds: exercise.rest === undefined ? REST : exercise.rest,
    })),
  }))

const shape = (result: RoutineDraft) =>
  result.exercises.map((exercise) => [
    exercise.exercise_id,
    exercise.sets.map((set) => set.target_weight),
  ])

describe('syncDraft', () => {
  it('drops an exercise the session did not do', () => {
    const result = syncDraft(
      draft([
        { id: 'a', sets: [60] },
        { id: 'b', sets: [50] },
      ]),
      performed([{ id: 'a', sets: 1 }]),
    )
    expect(shape(result)).toEqual([['a', [60]]])
  })

  it('adds one the session did, with no invented targets', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60] }]),
      performed([
        { id: 'a', sets: 1 },
        { id: 'c', sets: 2 },
      ]),
    )
    expect(shape(result)).toEqual([
      ['a', [60]],
      ['c', [null, null]],
    ])
  })

  it('follows the order the session was performed in', () => {
    const result = syncDraft(
      draft([
        { id: 'a', sets: [60] },
        { id: 'b', sets: [50] },
      ]),
      performed([
        { id: 'b', sets: 1 },
        { id: 'a', sets: 1 },
      ]),
    )
    expect(shape(result)).toEqual([
      ['b', [50]],
      ['a', [60]],
    ])
  })

  it('keeps the targets that were already planned, whatever was lifted', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60, 60] }]),
      performed([{ id: 'a', sets: 2 }]),
    )
    expect(shape(result)).toEqual([['a', [60, 60]]])
  })

  it('seeds an extra set from the last one rather than leaving it blank', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60, 62.5] }]),
      performed([{ id: 'a', sets: 4 }]),
    )
    expect(shape(result)).toEqual([['a', [60, 62.5, 62.5, 62.5]]])
  })

  it('gives each added set its own key, so React does not reuse a row', () => {
    const result = syncDraft(draft([{ id: 'a', sets: [60] }]), performed([{ id: 'a', sets: 3 }]))
    const uids = result.exercises[0].sets.map((set) => set.uid)
    expect(new Set(uids).size).toBe(3)
  })

  it('trims from the end when the session did fewer sets', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60, 62.5, 65] }]),
      performed([{ id: 'a', sets: 1 }]),
    )
    expect(shape(result)).toEqual([['a', [60]]])
  })

  it('gives each copy of a repeated exercise its own targets', () => {
    const result = syncDraft(
      draft([
        { id: 'a', sets: [60] },
        { id: 'a', sets: [40] },
      ]),
      performed([
        { id: 'a', sets: 1 },
        { id: 'a', sets: 1 },
      ]),
    )
    expect(shape(result)).toEqual([
      ['a', [60]],
      ['a', [40]],
    ])
  })

  it('skips an exercise the library no longer has, which a routine cannot plan with', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60] }]),
      performed([
        { id: 'a', sets: 1 },
        { id: null, sets: 3 },
      ]),
    )
    expect(shape(result)).toEqual([['a', [60]]])
  })

  it('keeps the routine name and day, which are not the session to change', () => {
    const result = syncDraft(
      draft([{ id: 'a', sets: [60] }], 'Leg day'),
      performed([{ id: 'a', sets: 1 }]),
    )
    expect(result.name).toBe('Leg day')
  })
})

describe('draftDiffers', () => {
  it('is false when the session matched the plan', () => {
    expect(draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([{ id: 'a', sets: 1 }]))).toBe(
      false,
    )
  })

  it('is true when an exercise was added', () => {
    expect(
      draftDiffers(
        draft([{ id: 'a', sets: [60] }]),
        performed([
          { id: 'a', sets: 1 },
          { id: 'b', sets: 1 },
        ]),
      ),
    ).toBe(true)
  })

  it('is true when an exercise was dropped', () => {
    expect(
      draftDiffers(
        draft([
          { id: 'a', sets: [60] },
          { id: 'b', sets: [50] },
        ]),
        performed([{ id: 'a', sets: 1 }]),
      ),
    ).toBe(true)
  })

  it('is true when the order changed', () => {
    expect(
      draftDiffers(
        draft([
          { id: 'a', sets: [60] },
          { id: 'b', sets: [50] },
        ]),
        performed([
          { id: 'b', sets: 1 },
          { id: 'a', sets: 1 },
        ]),
      ),
    ).toBe(true)
  })

  it('is true when the number of sets changed', () => {
    expect(draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([{ id: 'a', sets: 3 }]))).toBe(
      true,
    )
  })

  it('ignores an exercise the library no longer has', () => {
    expect(
      draftDiffers(
        draft([{ id: 'a', sets: [60] }]),
        performed([
          { id: 'a', sets: 1 },
          { id: null, sets: 2 },
        ]),
      ),
    ).toBe(false)
  })
})

describe('never emptying a routine', () => {
  it('does not offer when the session has nothing a routine can plan with', () => {
    // A workout whose exercises were all deleted from the library. Syncing would wipe the plan.
    expect(draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([{ id: null, sets: 3 }]))).toBe(
      false,
    )
  })

  it('does not offer for a workout with no exercises at all', () => {
    expect(draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([]))).toBe(false)
  })

  it('counts sets that were never ticked, so rearranging without logging still syncs', () => {
    // The set count is structure. A session nobody ticked is not a session containing nothing.
    expect(
      draftDiffers(
        draft([{ id: 'a', sets: [60] }]),
        performed([
          { id: 'a', sets: 1 },
          { id: 'b', sets: 3 },
        ]),
      ),
    ).toBe(true)
  })
})

describe('rest, now per set', () => {
  it('is carried from the session, set by set', () => {
    const result = syncDraft(draft([{ id: 'a', sets: [60, 60] }]), [
      {
        exercise_id: 'a',
        name: 'Exercise a',
        tracking_format: 'weight_reps',
        sets: [{ rest_seconds: 60 }, { rest_seconds: 180 }],
      },
    ])

    expect(result.exercises[0].sets.map((set) => set.rest_seconds)).toEqual([60, 180])
  })

  it('keeps the targets while taking the rests', () => {
    const result = syncDraft(draft([{ id: 'a', sets: [60, 80] }]), [
      {
        exercise_id: 'a',
        name: 'Exercise a',
        tracking_format: 'weight_reps',
        sets: [{ rest_seconds: 60 }, { rest_seconds: 180 }],
      },
    ])

    expect(result.exercises[0].sets.map((set) => set.target_weight)).toEqual([60, 80])
  })

  it('is a reason to offer, since the sync writes it', () => {
    expect(
      draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([{ id: 'a', sets: 1, rest: 150 }])),
    ).toBe(true)
  })

  it('is not a difference when every set agrees', () => {
    expect(draftDiffers(draft([{ id: 'a', sets: [60] }]), performed([{ id: 'a', sets: 1 }]))).toBe(
      false,
    )
  })
})
