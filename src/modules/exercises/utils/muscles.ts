import { type MuscleGroup, muscleGroups } from './muscleGroups'

/** Every individual muscle the catalogue names, kept under the group it belongs to. */
export const musclesByGroup = muscleGroups

export const allMuscles = Object.values(muscleGroups).flat()

export type Muscle = (typeof allMuscles)[number]

export function isMuscle(value: string): value is Muscle {
  return (allMuscles as readonly string[]).includes(value)
}

/** Which group a muscle sits in, for grouping a picker without a second mapping. */
export function groupOf(muscle: string): MuscleGroup | undefined {
  return (Object.keys(muscleGroups) as MuscleGroup[]).find((group) =>
    (muscleGroups[group] as readonly string[]).includes(muscle),
  )
}
