import { describe, expect, it } from 'vitest'
import { routineState } from './routineState'

const workout = ({
  name = 'Push' as string | null,
  ran = '2026-08-23T10:00:00Z' as string | null,
  routine = {
    id: 'r1',
    name: 'Push',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-08-01T10:00:00Z',
  } as { id: string; name: string; created_at: string; updated_at: string } | null,
} = {}) => ({ routine_name: name, started_at: ran, routine })

describe('routineState', () => {
  it('says nothing when the routine is as it was', () => {
    expect(routineState(workout())).toBeNull()
  })

  it('says deleted when the routine is gone but its name was kept', () => {
    expect(routineState(workout({ routine: null }))).toBe('deleted')
  })

  it('says nothing for a workout that never followed a routine', () => {
    // Both null is an ad-hoc session, not a deleted routine.
    expect(routineState(workout({ name: null, routine: null }))).toBeNull()
  })

  it('says changed when the routine was edited after the workout ran', () => {
    expect(
      routineState(
        workout({
          ran: '2026-08-23T10:00:00Z',
          routine: {
            id: 'r1',
            name: 'Push',
            created_at: '2026-07-01T10:00:00Z',
            updated_at: '2026-08-24T09:00:00Z',
          },
        }),
      ),
    ).toBe('changed')
  })

  it('says nothing when the edit came before the workout', () => {
    expect(
      routineState(
        workout({
          ran: '2026-08-23T10:00:00Z',
          routine: {
            id: 'r1',
            name: 'Push',
            created_at: '2026-07-01T10:00:00Z',
            updated_at: '2026-08-22T09:00:00Z',
          },
        }),
      ),
    ).toBeNull()
  })

  it('does not call an edit at the same moment a change', () => {
    expect(
      routineState(
        workout({
          ran: '2026-08-23T10:00:00Z',
          routine: {
            id: 'r1',
            name: 'Push',
            created_at: '2026-07-01T10:00:00Z',
            updated_at: '2026-08-23T10:00:00Z',
          },
        }),
      ),
    ).toBeNull()
  })

  it('claims nothing it cannot read', () => {
    expect(routineState(workout({ ran: null }))).toBeNull()
    expect(
      routineState(
        workout({
          routine: {
            id: 'r1',
            name: 'Push',
            created_at: '2026-07-01T10:00:00Z',
            updated_at: 'not a timestamp',
          },
        }),
      ),
    ).toBeNull()
  })
})

describe('a routine created from the workout', () => {
  it('is not called changed, since it did not exist to diverge from', () => {
    // Saved as a new routine from this very session, so its timestamps are after it ran.
    expect(
      routineState(
        workout({
          ran: '2026-08-23T10:00:00Z',
          routine: {
            id: 'r2',
            name: 'Push B',
            created_at: '2026-08-23T11:10:00Z',
            updated_at: '2026-08-23T11:10:00Z',
          },
        }),
      ),
    ).toBeNull()
  })

  it('is called changed once it is edited later, like any other routine', () => {
    expect(
      routineState(
        workout({
          ran: '2026-08-23T10:00:00Z',
          routine: {
            id: 'r2',
            name: 'Push B',
            created_at: '2026-08-20T10:00:00Z',
            updated_at: '2026-08-24T10:00:00Z',
          },
        }),
      ),
    ).toBe('changed')
  })
})
