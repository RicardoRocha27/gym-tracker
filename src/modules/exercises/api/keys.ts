import type { ExerciseFilters } from './types'

export const exerciseKeys = {
  all: ['exercises'] as const,
  list: (filters: ExerciseFilters) => ['exercises', 'list', filters] as const,
  detail: (id: string) => ['exercises', 'detail', id] as const,
}
