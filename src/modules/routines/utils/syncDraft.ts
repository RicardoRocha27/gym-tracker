import { newExerciseDraft, newSet, type RoutineDraft, type RoutineSetDraft } from '../schemas'

/**
 * What a session actually contained, as this slice needs to hear it. Neither slice knows the
 * other, so whoever performed the workout describes it in these terms.
 */
export type PerformedExercise = {
  /** Null when the exercise was deleted from the library, which a routine cannot plan with. */
  exercise_id: string | null
  name: string
  tracking_format: string
  /**
   * The sets the session held, whether or not they were ticked -- this is structure, not a log.
   * One entry each, carrying the rest that set planned.
   */
  sets: { rest_seconds: number | null }[]
}

/** Only what a routine can plan with: an exercise that still exists, and at least one set. */
function plannable(performed: PerformedExercise[]) {
  return performed.filter((exercise) => exercise.exercise_id !== null && exercise.sets.length > 0)
}

/**
 * The draft rewritten to the shape of a session: its exercises, in its order, with its set
 * counts.
 *
 * Targets are not touched. A set that already existed keeps the weight and reps that were
 * planned for it, because a routine's targets are a decision made with a clear head and one
 * heavy or light session should not overwrite them. Sets the session added are seeded from the
 * last existing one, which is the same guess adding a set mid-workout makes.
 *
 * Matched by exercise_id, first unmatched occurrence first, so a routine that legitimately
 * repeats an exercise keeps each copy's own targets.
 */
export function syncDraft(draft: RoutineDraft, performed: PerformedExercise[]): RoutineDraft {
  const available = [...draft.exercises]

  const exercises = plannable(performed).map((exercise) => {
    const index = available.findIndex((existing) => existing.exercise_id === exercise.exercise_id)
    const existing = index === -1 ? null : available.splice(index, 1)[0]

    const base =
      existing ??
      newExerciseDraft({
        id: exercise.exercise_id as string,
        name: exercise.name,
        tracking_format: exercise.tracking_format,
        // Rest comes from the session's own sets below, so there is nothing to seed from here.
        default_rest_seconds: 0,
      })

    return { ...base, sets: resize(base.sets, exercise.sets) }
  })

  return { ...draft, exercises }
}

/**
 * As many sets as the session held, each keeping the targets planned for it and taking the rest
 * the session used. Trims from the end; extends by repeating the last set's targets.
 */
function resize(
  sets: RoutineSetDraft[],
  performed: { rest_seconds: number | null }[],
): RoutineSetDraft[] {
  const seed = sets.at(-1)

  return performed.map((set, index) => {
    const existing = sets[index] ?? (seed ? { ...seed, uid: newSet().uid } : newSet())

    return { ...existing, rest_seconds: set.rest_seconds }
  })
}

/**
 * Whether syncing would change anything -- which is what decides if the offer is worth making.
 *
 * Compares the exercises and how many sets each has, the two things a sync copies. Targets are
 * deliberately not compared: they are never written, so a difference in them is not a reason
 * to offer.
 */
export function draftDiffers(draft: RoutineDraft, performed: PerformedExercise[]): boolean {
  const wanted = plannable(performed)

  // Nothing to plan from is not a difference worth offering: syncing would empty the routine,
  // and losing a routine is never what someone meant by finishing a workout.
  if (wanted.length === 0) return false

  if (wanted.length !== draft.exercises.length) return true

  return wanted.some((exercise, index) => {
    const existing = draft.exercises[index]
    return (
      existing.exercise_id !== exercise.exercise_id ||
      existing.sets.length !== exercise.sets.length ||
      // Rest is carried, so a set that rests differently is a reason to offer.
      exercise.sets.some((set, i) => existing.sets[i]?.rest_seconds !== set.rest_seconds)
    )
  })
}
