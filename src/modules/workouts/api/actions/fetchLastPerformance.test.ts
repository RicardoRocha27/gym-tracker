import { beforeEach, describe, expect, it, vi } from 'vitest'

let rpcCalls: [string, unknown][] = []
let result: { data: unknown; error: unknown } = { data: [], error: null }

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    rpc: (name: string, args: unknown) => {
      rpcCalls.push([name, args])
      return Promise.resolve(result)
    },
  },
}))

const { fetchLastPerformance } = await import('./fetchLastPerformance')

describe('fetchLastPerformance', () => {
  beforeEach(() => {
    rpcCalls = []
    result = { data: [], error: null }
  })

  it('asks the function about this workout', async () => {
    await fetchLastPerformance('w1')
    expect(rpcCalls[0]).toEqual(['get_last_performance', { p_workout_id: 'w1' }])
  })

  it('keys by exercise, which is how each card reads it', async () => {
    result = {
      data: [
        { exercise_id: 'ex1', performed_at: '2026-08-01', sets: [{ reps: 8, weight: 60 }] },
        { exercise_id: 'ex2', performed_at: '2026-08-01', sets: [{ reps: 12, weight: null }] },
      ],
      error: null,
    }
    const byExercise = await fetchLastPerformance('w1')
    expect(Object.keys(byExercise)).toEqual(['ex1', 'ex2'])
    expect(byExercise.ex1.sets[0]).toMatchObject({ reps: 8 })
  })

  it('skips rows with no exercise, since a deleted exercise has nothing to compare', async () => {
    result = {
      data: [{ exercise_id: null, performed_at: '2026-08-01', sets: [] }],
      error: null,
    }
    await expect(fetchLastPerformance('w1')).resolves.toEqual({})
  })

  it('returns nothing for a first-ever workout rather than failing', async () => {
    result = { data: null, error: null }
    await expect(fetchLastPerformance('w1')).resolves.toEqual({})
  })

  it('throws when the call fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchLastPerformance('w1')).rejects.toThrow('offline')
  })
})
