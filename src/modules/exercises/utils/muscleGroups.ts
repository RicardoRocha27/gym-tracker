// The dataset names 17 individual muscles, which is too fine a filter to tap through on a
// phone. These six groups are the vocabulary a lifter actually uses, mapped onto it.
export const muscleGroups = {
  chest: ['chest'],
  back: ['lats', 'middle back', 'lower back', 'traps'],
  shoulders: ['shoulders', 'neck'],
  arms: ['biceps', 'triceps', 'forearms'],
  core: ['abdominals'],
  legs: ['quadriceps', 'hamstrings', 'calves', 'glutes', 'adductors', 'abductors'],
} as const

export type MuscleGroup = keyof typeof muscleGroups

export const muscleGroupNames = Object.keys(muscleGroups) as MuscleGroup[]

export function isMuscleGroup(value: string | null): value is MuscleGroup {
  return value !== null && value in muscleGroups
}
