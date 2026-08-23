import type { WorkoutRecord } from '../api/types'

/** Null when there is nothing to say: no routine was followed, or it is still as it was. */
export type RoutineState = 'deleted' | 'changed' | null

/**
 * What became of the routine a workout followed.
 *
 * The workout keeps its own copy of the name and of every exercise, so a deleted or edited
 * routine never changes what was recorded. This only reports what happened to the plan, so a
 * reader is not left wondering why a routine they open no longer looks like the session.
 *
 * "Changed" is read from the routine's updated_at, not by comparing contents: the workout is a
 * snapshot of one session and the routine has moved on since, which is the honest claim. Both
 * an edit and an archive count -- each is the plan changing after the fact.
 */
export function routineState(workout: {
  routine_name: string | null
  started_at: string | null
  routine: WorkoutRecord['routine']
}): RoutineState {
  // Never followed a routine, so there is nothing to have become of it.
  if (!workout.routine_name) return null

  if (!workout.routine) return 'deleted'
  if (!workout.started_at) return null

  const changedAt = Date.parse(workout.routine.updated_at)
  const createdAt = Date.parse(workout.routine.created_at)
  const ranAt = Date.parse(workout.started_at)
  if (Number.isNaN(changedAt) || Number.isNaN(ranAt)) return null

  // A routine that did not exist when the session ran cannot have changed since -- this is a
  // routine created from the workout, and it is where the routine came from, not a divergence.
  if (!Number.isNaN(createdAt) && createdAt > ranAt) return null

  return changedAt > ranAt ? 'changed' : null
}
