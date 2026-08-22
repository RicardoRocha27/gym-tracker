/** Every equipment value the catalogue uses. Rows with none are stored as 'other'. */
export const equipmentValues = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'kettlebells',
  'bands',
  'body only',
  'medicine ball',
  'exercise ball',
  'foam roll',
  'e-z curl bar',
  'other',
] as const

export type Equipment = (typeof equipmentValues)[number]

/**
 * Spelled out rather than derived from the value, so the keys are literal types the typed
 * i18n can check. A regex that turned 'e-z curl bar' into a key produced a plain string,
 * which meant a missing translation compiled fine.
 */
export const equipmentLabelKeys = {
  barbell: 'equipment_barbell',
  dumbbell: 'equipment_dumbbell',
  machine: 'equipment_machine',
  cable: 'equipment_cable',
  kettlebells: 'equipment_kettlebells',
  bands: 'equipment_bands',
  'body only': 'equipment_body_only',
  'medicine ball': 'equipment_medicine_ball',
  'exercise ball': 'equipment_exercise_ball',
  'foam roll': 'equipment_foam_roll',
  'e-z curl bar': 'equipment_e_z_curl_bar',
  other: 'equipment_other',
} as const satisfies Record<Equipment, string>
