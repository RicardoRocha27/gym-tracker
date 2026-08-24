export const workoutKeys = {
  all: ['workouts'] as const,
  active: ['workouts', 'active'] as const,
  detail: (id: string) => ['workouts', 'detail', id] as const,
  history: ['workouts', 'history'] as const,
  /**
   * Shared by every write to a set, so the page can tell whether any is still outstanding.
   * Finishing reads the workout back, and that read must not overtake an edit.
   */
  setWrites: ['workouts', 'set-write'] as const,
  days: (from: string, to: string) => ['workouts', 'days', from, to] as const,
}
