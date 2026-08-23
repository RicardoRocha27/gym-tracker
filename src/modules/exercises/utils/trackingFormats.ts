import type { Database } from '@/generated/database.types'

export type TrackingFormat = Database['public']['Enums']['tracking_format']

/** How a movement is logged -- the field the whole product turns on. */
export const trackingFormatValues = [
  'weight_reps',
  'reps',
  'time',
  'distance_time',
  'assisted_weight',
] as const satisfies readonly TrackingFormat[]

/** The i18n keys already exist: the detail page renders the same labels. */
export const trackingFormatLabelKeys = {
  weight_reps: 'weight_reps',
  reps: 'reps',
  time: 'time',
  distance_time: 'distance_time',
  assisted_weight: 'assisted_weight',
} as const satisfies Record<TrackingFormat, string>
