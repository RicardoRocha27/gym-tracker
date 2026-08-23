/** ISO weekday, 1 = Monday, matching the routines.target_day check constraint. */
export const dayLabelKeys = {
  1: 'day_1',
  2: 'day_2',
  3: 'day_3',
  4: 'day_4',
  5: 'day_5',
  6: 'day_6',
  7: 'day_7',
} as const

export type IsoWeekday = keyof typeof dayLabelKeys

export function isIsoWeekday(value: number | null): value is IsoWeekday {
  return value !== null && Number.isInteger(value) && value >= 1 && value <= 7
}
