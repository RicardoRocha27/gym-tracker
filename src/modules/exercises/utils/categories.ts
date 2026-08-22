import type { ExerciseCategory } from '../api/types'

export const categoryValues = [
  'strength',
  'stretching',
  'plyometrics',
  'powerlifting',
  'olympic_weightlifting',
  'strongman',
  'cardio',
] as const satisfies readonly ExerciseCategory[]

export const categoryLabelKeys = {
  strength: 'category_strength',
  stretching: 'category_stretching',
  plyometrics: 'category_plyometrics',
  powerlifting: 'category_powerlifting',
  olympic_weightlifting: 'category_olympic_weightlifting',
  strongman: 'category_strongman',
  cardio: 'category_cardio',
} as const satisfies Record<ExerciseCategory, string>
