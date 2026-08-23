/** An exercise there is something to show for, and how it is measured. */
export type TrainedExercise = {
  exerciseId: string
  name: string
  trackingFormat: string
  sessions: number
  lastPerformedAt: string
}

/** One session's best figures for a single exercise. A point on a line. */
export type ExercisePoint = {
  workoutId: string
  performedAt: string
  bestWeight: number | null
  bestE1rm: number | null
  bestReps: number | null
  bestSeconds: number | null
  volume: number
  sets: number
}
