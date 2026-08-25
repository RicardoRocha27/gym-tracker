import { v7 as uuidv7 } from 'uuid'
import { z } from 'zod'

/**
 * What the routines slice needs from an exercise to plan with it. Declared here because the
 * hole belongs to this slice -- the picker that fills it is passed in from app/, which is the
 * only layer allowed to know both slices exist.
 */
export type PickedExercise = {
  id: string
  name: string
  tracking_format: string
  default_rest_seconds: number
}

/**
 * A planned set. Every target is nullable: what a set means depends on the exercise's
 * tracking format, so reps-and-weight, reps-only and timed exercises all use this shape and
 * fill in what applies.
 */
export const routineSetDraftSchema = z.object({
  /**
   * A client-side identity, so React can key rows through a reorder. Planned rows have no
   * database id until the routine is saved, and keying by index makes React reuse the wrong
   * row's DOM when the order changes. Stripped before saving.
   */
  uid: z.string(),
  target_reps: z.number().int().min(0).max(1000).nullable(),
  target_weight: z.number().min(0).max(9999).nullable(),
  target_seconds: z.number().int().min(0).max(86400).nullable(),
  is_warmup: z.boolean(),
  /** Rest after this set. Null means none -- the last set of a routine usually wants nothing. */
  rest_seconds: z.number().int().min(0).max(1800, 'restTooHigh').nullable(),
})

export const routineExerciseDraftSchema = z.object({
  uid: z.string(),
  exercise_id: z.string(),
  // Carried for display and dropped before saving: the exercise's own row owns these.
  name: z.string(),
  tracking_format: z.string(),
  notes: z.string().trim().max(500, 'notesTooLong'),
  sets: z.array(routineSetDraftSchema).min(1, 'setRequired'),
})

export const routineDraftSchema = z.object({
  name: z.string().trim().min(2, 'nameTooShort').max(80, 'nameTooLong'),
  description: z.string().trim().max(500, 'descriptionTooLong'),
  target_day: z.number().int().min(1).max(7).nullable(),
  exercises: z.array(routineExerciseDraftSchema).min(1, 'exerciseRequired'),
})

export type RoutineSetDraft = z.infer<typeof routineSetDraftSchema>
export type RoutineExerciseDraft = z.infer<typeof routineExerciseDraftSchema>
export type RoutineDraft = z.infer<typeof routineDraftSchema>

export type ValidationMessage =
  | 'nameTooShort'
  | 'nameTooLong'
  | 'descriptionTooLong'
  | 'notesTooLong'
  | 'setRequired'
  | 'exerciseRequired'
  | 'restTooHigh'

export const emptyRoutineDraft: RoutineDraft = {
  name: '',
  description: '',
  target_day: null,
  exercises: [],
}

/**
 * A set with nothing filled in but its rest, which is what "add set" produces.
 *
 * The rest is seeded because it is the one field that is nearly always the same as the last
 * set's -- typing it per set would be the cost of moving rest onto sets, and it does not have
 * to be paid.
 */
export function newSet(restSeconds: number | null = null): RoutineSetDraft {
  return {
    uid: uuidv7(),
    target_reps: null,
    target_weight: null,
    target_seconds: null,
    is_warmup: false,
    rest_seconds: restSeconds,
  }
}

export function newExerciseDraft(picked: PickedExercise): RoutineExerciseDraft {
  return {
    uid: uuidv7(),
    exercise_id: picked.id,
    name: picked.name,
    tracking_format: picked.tracking_format,
    notes: '',
    // Seeded from the exercise, so a routine starts with a sensible rest rather than an empty
    // box on every set.
    sets: [newSet(picked.default_rest_seconds)],
  }
}
