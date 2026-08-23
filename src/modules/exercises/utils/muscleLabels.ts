import type { allMuscles } from './muscles'

/**
 * Spelled out rather than derived, so the keys are literal types the typed i18n can check --
 * the same reason the equipment labels are. 'middle back' becomes muscle_middle_back.
 */
export const muscleLabelKeys = {
  chest: 'muscle_chest',
  lats: 'muscle_lats',
  'middle back': 'muscle_middle_back',
  'lower back': 'muscle_lower_back',
  traps: 'muscle_traps',
  shoulders: 'muscle_shoulders',
  neck: 'muscle_neck',
  biceps: 'muscle_biceps',
  triceps: 'muscle_triceps',
  forearms: 'muscle_forearms',
  abdominals: 'muscle_abdominals',
  quadriceps: 'muscle_quadriceps',
  hamstrings: 'muscle_hamstrings',
  calves: 'muscle_calves',
  glutes: 'muscle_glutes',
  adductors: 'muscle_adductors',
  abductors: 'muscle_abductors',
} as const satisfies Record<(typeof allMuscles)[number], string>
