import type { MuscleGroup } from './muscleGroups'

/**
 * Prefixed, like the equipment and individual-muscle labels. Bare group keys collided with
 * unrelated words -- "back" the body part against "back" the navigation label, which English
 * hid because both read the same and Portuguese did not.
 */
export const muscleGroupLabelKeys = {
  chest: 'group_chest',
  back: 'group_back',
  shoulders: 'group_shoulders',
  arms: 'group_arms',
  core: 'group_core',
  legs: 'group_legs',
} as const satisfies Record<MuscleGroup, string>
