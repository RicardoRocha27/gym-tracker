/** Which inputs a planned set shows. */
export type SetInputs = { reps: boolean; weight: boolean; seconds: boolean }

/**
 * Read from the exercise's tracking format as a plain string rather than by importing the
 * exercises slice's enum. Planning and logging will not stay the same shape -- the logger
 * cares about distance and RPE, which mean nothing to a template -- so the two reading it
 * their own way is the honest arrangement, not a missed abstraction.
 *
 * Unknown formats fall back to weight and reps, which covers most of the catalogue.
 */
export function setInputsFor(trackingFormat: string): SetInputs {
  switch (trackingFormat) {
    case 'reps':
      return { reps: true, weight: false, seconds: false }
    case 'time':
    case 'distance_time':
      return { reps: false, weight: false, seconds: true }
    default:
      return { reps: true, weight: true, seconds: false }
  }
}
