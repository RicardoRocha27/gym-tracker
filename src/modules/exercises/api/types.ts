import type { Database } from '@/generated/database.types'
import type { MuscleGroup } from '../utils/muscleGroups'

export type Exercise = Database['public']['Tables']['exercises']['Row']
export type ExerciseCategory = Database['public']['Enums']['exercise_category']

export type ExerciseListItem = Pick<
  Exercise,
  | 'id'
  | 'name'
  | 'category'
  | 'equipment'
  | 'primary_muscles'
  | 'images'
  | 'tracking_format'
  | 'level'
  | 'owner_id'
>

export type ExerciseFilters = {
  search: string
  muscleGroup: MuscleGroup | null
  equipment: string | null
  category: ExerciseCategory | null
}

export const emptyFilters: ExerciseFilters = {
  search: '',
  muscleGroup: null,
  equipment: null,
  category: null,
}

export const LIST_COLUMNS =
  'id, name, category, equipment, primary_muscles, images, tracking_format, level, owner_id'
