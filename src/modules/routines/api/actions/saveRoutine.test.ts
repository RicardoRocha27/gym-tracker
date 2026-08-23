import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyRoutineDraft, newSet } from '../../schemas'

let rpcCalls: [string, unknown][] = []
let result: { data: unknown; error: unknown } = { data: 'routine-id', error: null }

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    rpc: (name: string, args: unknown) => {
      rpcCalls.push([name, args])
      return Promise.resolve(result)
    },
  },
}))

const { saveRoutine } = await import('./saveRoutine')

const draft = {
  ...emptyRoutineDraft,
  name: 'Push day',
  exercises: [
    {
      uid: 'draft-uid',
      exercise_id: 'ex-1',
      name: 'Bench press',
      tracking_format: 'weight_reps',
      rest_seconds: 120,
      notes: 'slow eccentric',
      sets: [{ ...newSet(), target_reps: 8, target_weight: 60 }],
    },
  ],
}

const payload = () => {
  const call = rpcCalls[0]
  if (!call) throw new Error('save_routine was never called')
  return (call[1] as { payload: Record<string, unknown> }).payload
}

describe('saveRoutine', () => {
  beforeEach(() => {
    rpcCalls = []
    result = { data: 'routine-id', error: null }
  })

  it('goes through the transactional function rather than writing tables directly', async () => {
    await saveRoutine(draft)
    expect(rpcCalls[0][0]).toBe('save_routine')
  })

  it('sends a null id when creating, which is how the function decides to insert', async () => {
    await saveRoutine(draft)
    expect(payload().id).toBeNull()
  })

  it('sends the id when editing', async () => {
    await saveRoutine(draft, 'existing')
    expect(payload().id).toBe('existing')
  })

  it('strips display-only fields, which belong to the exercise row', async () => {
    await saveRoutine(draft)
    const [exercise] = payload().exercises as Record<string, unknown>[]
    expect(exercise).not.toHaveProperty('name')
    expect(exercise).not.toHaveProperty('tracking_format')
    expect(exercise).not.toHaveProperty('uid')
    expect((exercise.sets as Record<string, unknown>[])[0]).not.toHaveProperty('uid')
    expect(exercise.exercise_id).toBe('ex-1')
  })

  it('sends no positions, since the function numbers them from array order', async () => {
    await saveRoutine(draft)
    const [exercise] = payload().exercises as Record<string, unknown>[]
    expect(exercise).not.toHaveProperty('position')
    expect((exercise.sets as Record<string, unknown>[])[0]).not.toHaveProperty('position')
  })

  it('keeps the set targets', async () => {
    await saveRoutine(draft)
    const [exercise] = payload().exercises as Record<string, unknown>[]
    expect((exercise.sets as Record<string, unknown>[])[0]).toMatchObject({
      target_reps: 8,
      target_weight: 60,
      is_warmup: false,
    })
  })

  it('returns the routine id the function assigned', async () => {
    await expect(saveRoutine(draft)).resolves.toBe('routine-id')
  })

  it('throws when the transaction is rejected, so nothing claims it saved', async () => {
    result = { data: null, error: new Error('routine not found or not yours') }
    await expect(saveRoutine(draft)).rejects.toThrow(/not yours/)
  })
})
