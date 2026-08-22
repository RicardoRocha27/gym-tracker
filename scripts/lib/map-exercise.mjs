// Maps a free-exercise-db record onto our `exercises` row shape.
//
// Source: https://github.com/yuhonas/free-exercise-db (Unlicense / public domain),
// 873 exercises. It carries name, muscles, equipment, category, level, mechanic,
// instructions and two images per exercise -- but nothing about how to *log* a
// movement, which is the field the product actually turns on. So tracking_format,
// default rest and unilateral status are derived here, heuristically, and are meant
// to be corrected by hand where the guess is poor.

/** @typedef {'weight_reps'|'reps'|'time'|'distance_time'|'assisted_weight'} TrackingFormat */

const DISTANCE_HINTS = /\b(run|running|sprint|jog|cycl|bike|row|swim|walk|skat)/i
const ASSISTED_HINTS = /\bassisted\b/i
const UNILATERAL_HINTS =
  /\b(one[- ]arm|single[- ]arm|one[- ]leg|single[- ]leg|one[- ]handed|alternating|unilateral)\b/i

const BODYWEIGHT_EQUIPMENT = new Set(['body only', null, undefined])

/** @returns {TrackingFormat} */
export function trackingFormat({ name, category, equipment }) {
  if (ASSISTED_HINTS.test(name)) return 'assisted_weight'
  if (category === 'cardio') return DISTANCE_HINTS.test(name) ? 'distance_time' : 'time'
  if (category === 'stretching') return 'time'
  if (BODYWEIGHT_EQUIPMENT.has(equipment)) return 'reps'
  return 'weight_reps'
}

export function defaultRestSeconds({ category, mechanic }) {
  if (category === 'stretching') return 30
  if (category === 'cardio') return 60
  if (category === 'powerlifting' || category === 'olympic weightlifting') return 180
  return mechanic === 'isolation' ? 60 : 120
}

export function isUnilateral({ name }) {
  return UNILATERAL_HINTS.test(name)
}

// The dataset spells multi-word categories with a space; the exercise_category enum uses
// snake_case, so an unmapped "olympic weightlifting" fails the insert outright.
export function categoryEnum({ category }) {
  return category.replaceAll(' ', '_')
}

export function mapExercise(source) {
  return {
    slug: source.id,
    name: source.name,
    category: categoryEnum(source),
    equipment: source.equipment ?? 'other',
    level: source.level,
    mechanic: source.mechanic ?? null,
    force: source.force ?? null,
    primary_muscles: source.primaryMuscles ?? [],
    secondary_muscles: source.secondaryMuscles ?? [],
    instructions: source.instructions ?? [],
    images: source.images ?? [],
    tracking_format: trackingFormat(source),
    default_rest_seconds: defaultRestSeconds(source),
    is_unilateral: isUnilateral(source),
  }
}
