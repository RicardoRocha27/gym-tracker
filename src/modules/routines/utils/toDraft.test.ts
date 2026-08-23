import { describe, expect, it } from 'vitest'
import type { RoutineDetail } from '../api/types'
import { routineToDraft } from './toDraft'

const routine = {
  id: 'r1',
  name: 'Push day',
  description: null,
  target_day: 2,
  routine_exercises: [
    {
      id: 're1',
      exercise_id: 'ex1',
      rest_seconds: 120,
      notes: null,
      exercise: { id: 'ex1', name: 'Bench press', equipment: 'barbell', tracking_format: 'reps' },
      routine_sets: [
        {
          id: 's1',
          target_reps: 8,
          target_weight: '62.50',
          target_seconds: null,
          is_warmup: false,
        },
      ],
    },
  ],
} as unknown as RoutineDetail

describe('routineToDraft', () => {
  it('reuses saved ids as draft keys, since those rows already have identity', () => {
    const draft = routineToDraft(routine)
    expect(draft.exercises[0].uid).toBe('re1')
    expect(draft.exercises[0].sets[0].uid).toBe('s1')
  })

  it('turns a numeric weight into a number, which PostgREST sends as a string', () => {
    expect(routineToDraft(routine).exercises[0].sets[0].target_weight).toBe(62.5)
  })

  it('keeps a null weight null rather than coercing it to zero', () => {
    const withoutWeight = {
      ...routine,
      routine_exercises: [
        {
          ...routine.routine_exercises[0],
          routine_sets: [{ ...routine.routine_exercises[0].routine_sets[0], target_weight: null }],
        },
      ],
    } as unknown as RoutineDetail
    expect(routineToDraft(withoutWeight).exercises[0].sets[0].target_weight).toBeNull()
  })

  it('turns null text into empty strings, which is what the inputs expect', () => {
    const draft = routineToDraft(routine)
    expect(draft.description).toBe('')
    expect(draft.exercises[0].notes).toBe('')
  })

  it('carries the tracking format through, since it decides which inputs show', () => {
    expect(routineToDraft(routine).exercises[0].tracking_format).toBe('reps')
  })

  it('falls back to weight and reps when the exercise row is missing', () => {
    const orphaned = {
      ...routine,
      routine_exercises: [{ ...routine.routine_exercises[0], exercise: null }],
    } as unknown as RoutineDetail
    const draft = routineToDraft(orphaned)
    expect(draft.exercises[0].tracking_format).toBe('weight_reps')
    expect(draft.exercises[0].name).toBe('')
  })
})
