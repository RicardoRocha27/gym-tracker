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
