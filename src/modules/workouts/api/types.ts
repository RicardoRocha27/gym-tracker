import type { Database } from '@/generated/database.types'

export type Workout = Database['public']['Tables']['workouts']['Row']
export type WorkoutExercise = Database['public']['Tables']['workout_exercises']['Row']
export type WorkoutSet = Database['public']['Tables']['workout_sets']['Row']
export type WorkoutStatus = Database['public']['Enums']['workout_status']

/**
 * A workout with everything under it, which is what the live screen edits. One request: a
 * query per exercise would be a request per exercise mid-session, on gym wifi.
 */
export type WorkoutDetail = Workout & {
  workout_exercises: (WorkoutExercise & { workout_sets: WorkoutSet[] })[]
}

export const DETAIL_COLUMNS = `
  *,
  workout_exercises(
    *,
    workout_sets(*)
  )
`

/**
 * The routine as it stands now, or null once it is deleted -- workouts.routine_id is set null
 * on delete, while routine_name keeps the snapshot. The pair is what tells a deleted routine
 * apart from a workout that never had one.
 */
export type CurrentRoutine = {
  id: string
  name: string
  created_at: string
  updated_at: string
} | null

/** A recorded workout: the session as it was, plus the routine as it stands now. */
export type WorkoutRecord = WorkoutDetail & { routine: CurrentRoutine }

/**
 * Reading back a workout brings the current routine with it, so it can say the plan has moved
 * on. One embedded join rather than a query per row down a list.
 */
export const RECORD_COLUMNS = `
  *,
  routine:routines(id, name, created_at, updated_at),
  workout_exercises(
    *,
    workout_sets(*)
  )
`
