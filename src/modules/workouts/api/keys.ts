export const workoutKeys = {
  all: ['workouts'] as const,
  active: ['workouts', 'active'] as const,
  detail: (id: string) => ['workouts', 'detail', id] as const,
  history: ['workouts', 'history'] as const,
}
