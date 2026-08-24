export const goalKeys = {
  all: ['goals'] as const,
  weekly: ['goals', 'weekly'] as const,
  workoutsIn: (from: string, to: string) => ['goals', 'workouts-in', from, to] as const,
}
