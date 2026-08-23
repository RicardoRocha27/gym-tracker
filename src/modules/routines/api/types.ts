import type { Database } from '@/generated/database.types'

export type Routine = Database['public']['Tables']['routines']['Row']
export type RoutineExercise = Database['public']['Tables']['routine_exercises']['Row']
export type RoutineSet = Database['public']['Tables']['routine_sets']['Row']

/** A routine plus how many exercises it holds -- counted by Postgres, not by fetching them. */
export type RoutineListItem = Pick<
  Routine,
  'id' | 'name' | 'description' | 'target_day' | 'position' | 'archived_at'
> & { exercise_count: number }

/**
 * A routine with everything under it, which is what the builder edits and what starting a
 * workout needs. One request: the alternative is a query per exercise for its sets.
 */
export type RoutineDetail = Routine & {
  routine_exercises: (RoutineExercise & {
    exercise: { id: string; name: string; equipment: string; tracking_format: string } | null
    routine_sets: RoutineSet[]
  })[]
}

export const LIST_COLUMNS =
  'id, name, description, target_day, position, archived_at, routine_exercises(count)'

export const DETAIL_COLUMNS = `
  *,
  routine_exercises(
    *,
    exercise:exercises(id, name, equipment, tracking_format),
    routine_sets(*)
  )
`
