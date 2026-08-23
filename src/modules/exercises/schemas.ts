import { z } from 'zod'
import { categoryValues } from './utils/categories'
import { equipmentValues } from './utils/equipment'
import { allMuscles } from './utils/muscles'
import { trackingFormatValues } from './utils/trackingFormats'

/**
 * Validates a custom exercise before it reaches Postgres. The enums mirror the database's
 * own, so an invalid value is caught in the form rather than as a constraint violation the
 * user cannot read.
 *
 * No slug: the table's check constraint allows one only on curated rows, which is what keeps
 * a user-created exercise from colliding with the catalogue.
 */
export const customExerciseSchema = z.object({
  name: z.string().trim().min(2, 'nameTooShort').max(80, 'nameTooLong'),
  category: z.enum(categoryValues),
  equipment: z.enum(equipmentValues),
  tracking_format: z.enum(trackingFormatValues),
  primary_muscles: z.array(z.enum(allMuscles)).min(1, 'muscleRequired'),
  // Not z.coerce: coercion makes the schema's input type unknown, which stops the form from
  // accepting it as a validator. The number input already hands over a number.
  default_rest_seconds: z
    .number()
    .int('restWholeNumber')
    .min(0, 'restTooLow')
    .max(1800, 'restTooHigh'),
  notes: z.string().trim().max(500, 'notesTooLong'),
})

export type CustomExerciseInput = z.infer<typeof customExerciseSchema>

/**
 * The messages above, as a union. Typed rather than string so the form's t(error) is a
 * checked i18n key -- otherwise a renamed message renders its own name.
 */
export type ValidationMessage =
  | 'nameTooShort'
  | 'nameTooLong'
  | 'muscleRequired'
  | 'restWholeNumber'
  | 'restTooLow'
  | 'restTooHigh'
  | 'notesTooLong'

export const emptyCustomExercise: CustomExerciseInput = {
  name: '',
  category: 'strength',
  equipment: 'other',
  tracking_format: 'weight_reps',
  primary_muscles: [],
  default_rest_seconds: 90,
  notes: '',
}
