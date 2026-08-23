import { beforeEach, describe, expect, it, vi } from 'vitest'

let rpcCalls: [string, Record<string, unknown>][] = []
let result: { data: unknown; error: unknown } = { data: 'w1', error: null }

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    rpc: (name: string, args: Record<string, unknown>) => {
      rpcCalls.push([name, args])
      return Promise.resolve(result)
    },
  },
}))

const { startWorkout } = await import('./startWorkout')

const args = () => rpcCalls[0]?.[1] ?? {}

describe('startWorkout', () => {
  beforeEach(() => {
    rpcCalls = []
    result = { data: 'w1', error: null }
  })

  it('goes through the transactional function', async () => {
    await startWorkout()
    expect(rpcCalls[0][0]).toBe('start_workout')
  })

  it('generates the id here, which is what makes a retry recognisable', async () => {
    await startWorkout()
    expect(String(args().p_workout_id)).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    )
  })

  it('uses a fresh id per call, so two workouts are not confused for a retry', async () => {
    await startWorkout()
    const first = args().p_workout_id
    rpcCalls = []
    await startWorkout()
    expect(args().p_workout_id).not.toBe(first)
  })

  it('passes the routine when starting from one', async () => {
    await startWorkout('r1')
    expect(args().p_routine_id).toBe('r1')
  })

  it('sends no routine for an empty workout', async () => {
    await startWorkout()
    expect(args().p_routine_id).toBeUndefined()
  })

  it('returns the workout id the function confirmed', async () => {
    await expect(startWorkout()).resolves.toBe('w1')
  })

  it('throws when one is already in progress, so the caller can offer to resume', async () => {
    result = { data: null, error: { code: '23505', message: 'a workout is already in progress' } }
    await expect(startWorkout()).rejects.toMatchObject({ code: '23505' })
  })
})
