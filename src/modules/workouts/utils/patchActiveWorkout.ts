import type { WorkoutDetail, WorkoutSet } from '../api/types'

/**
 * Applies a change to one set inside the cached workout, so an optimistic update can be
 * expressed as data rather than as a hand-written traversal at every call site.
 *
 * Returns the same workout untouched when nothing matched, which keeps a stale id from
 * quietly rebuilding the object and forcing a re-render.
 */
export function patchSet(
  workout: WorkoutDetail,
  setId: string,
  patch: Partial<WorkoutSet>,
): WorkoutDetail {
  let found = false

  const workout_exercises = workout.workout_exercises.map((exercise) => {
    if (!exercise.workout_sets.some((set) => set.id === setId)) return exercise
    found = true

    return {
      ...exercise,
      workout_sets: exercise.workout_sets.map((set) =>
        set.id === setId ? { ...set, ...patch } : set,
      ),
    }
  })

  return found ? { ...workout, workout_exercises } : workout
}

/** Drops a set from the cached workout. */
export function removeSet(workout: WorkoutDetail, setId: string): WorkoutDetail {
  return {
    ...workout,
    workout_exercises: workout.workout_exercises.map((exercise) => ({
      ...exercise,
      workout_sets: exercise.workout_sets.filter((set) => set.id !== setId),
    })),
  }
}

/** Appends a set to one exercise in the cached workout. */
export function appendSet(
  workout: WorkoutDetail,
  workoutExerciseId: string,
  set: WorkoutSet,
): WorkoutDetail {
  return {
    ...workout,
    workout_exercises: workout.workout_exercises.map((exercise) =>
      exercise.id === workoutExerciseId
        ? { ...exercise, workout_sets: [...exercise.workout_sets, set] }
        : exercise,
    ),
  }
}

/** Drops an exercise, and with it every set under it. */
export function removeExercise(workout: WorkoutDetail, exerciseId: string): WorkoutDetail {
  return {
    ...workout,
    workout_exercises: workout.workout_exercises.filter((exercise) => exercise.id !== exerciseId),
  }
}
