import type { WorkoutDetail } from '../api/types'

export type Move = {
  workout: WorkoutDetail
  /** Only the rows whose position actually changed, which for a swap is two. */
  positions: { id: string; position: number }[]
}

/**
 * Swaps an exercise with its neighbour, in the cached workout and in the positions to write.
 *
 * A swap exchanges the two rows' position values rather than renumbering the list, so gaps
 * left by a removed exercise stay harmless -- exchanging 2 and 4 still puts each where the
 * other was. Renumbering would touch every row to achieve the same thing.
 *
 * Returns null at the ends of the list, so "cannot move" is one answer rather than a rule the
 * caller has to know as well.
 */
export function moveExercise(
  workout: WorkoutDetail,
  exerciseId: string,
  direction: 'up' | 'down',
): Move | null {
  const exercises = workout.workout_exercises
  const from = exercises.findIndex((exercise) => exercise.id === exerciseId)
  if (from === -1) return null

  const to = direction === 'up' ? from - 1 : from + 1
  if (to < 0 || to >= exercises.length) return null

  const moving = exercises[from]
  const displaced = exercises[to]

  const reordered = [...exercises]
  reordered[from] = { ...displaced, position: moving.position }
  reordered[to] = { ...moving, position: displaced.position }

  return {
    workout: { ...workout, workout_exercises: reordered },
    positions: [
      { id: moving.id, position: displaced.position },
      { id: displaced.id, position: moving.position },
    ],
  }
}
