import { beforeEach, describe, expect, it, vi } from 'vitest'

let result: { data: unknown; error: unknown } = { data: [], error: null }
const rpc = vi.fn()

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    rpc: (...args: unknown[]) => {
      rpc(...args)
      return Promise.resolve(result)
    },
  },
}))

const { fetchWorkoutPrs } = await import('./fetchWorkoutPrs')

const row = (over: Record<string, unknown> = {}) => ({
  exercise_id: 'x1',
  exercise_name: 'Bench',
  kind: 'weight',
  value: '62.50',
  previous_best: '60.00',
  ...over,
})

describe('fetchWorkoutPrs', () => {
  beforeEach(() => {
    rpc.mockReset()
    result = { data: [], error: null }
  })

  it('asks the database, which is where the history is', async () => {
    await fetchWorkoutPrs('w1')
    expect(rpc).toHaveBeenCalledWith('get_workout_prs', { p_workout_id: 'w1' })
  })

  it('converts the numbers, which arrive as strings', async () => {
    result = { data: [row()], error: null }
    await expect(fetchWorkoutPrs('w1')).resolves.toEqual([
      { exerciseId: 'x1', exerciseName: 'Bench', kind: 'weight', value: 62.5, previousBest: 60 },
    ])
  })

  it('drops a row it cannot read rather than rendering NaN', async () => {
    result = { data: [row({ value: null }), row({ exercise_id: null })], error: null }
    await expect(fetchWorkoutPrs('w1')).resolves.toEqual([])
  })

  it('returns nothing when the session beat nothing', async () => {
    result = { data: null, error: null }
    await expect(fetchWorkoutPrs('w1')).resolves.toEqual([])
  })

  it('throws when the call fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchWorkoutPrs('w1')).rejects.toThrow('offline')
  })
})
