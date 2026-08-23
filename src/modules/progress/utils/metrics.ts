import type { ExercisePoint } from '../api/types'

export type Metric = 'e1rm' | 'weight' | 'volume' | 'reps' | 'seconds'

const WEIGHTED = ['e1rm', 'weight', 'volume'] as const

/**
 * The metrics worth plotting for how an exercise is tracked. A bodyweight exercise has no
 * weight to chart and a plank has no reps, and offering either would be an empty line.
 */
export function metricsFor(trackingFormat: string): Metric[] {
  if (trackingFormat === 'weight_reps' || trackingFormat === 'assisted_weight') {
    return [...WEIGHTED]
  }
  if (trackingFormat === 'reps') return ['reps', 'volume']
  return ['seconds']
}

/**
 * Estimated one-rep max first for anything loaded: it is the only figure that moves when the
 * same weight goes up in reps, which is most of what progress looks like week to week.
 */
export function defaultMetric(trackingFormat: string): Metric {
  return metricsFor(trackingFormat)[0]
}

const readers: Record<Metric, (point: ExercisePoint) => number | null> = {
  e1rm: (point) => point.bestE1rm,
  weight: (point) => point.bestWeight,
  volume: (point) => point.volume,
  reps: (point) => point.bestReps,
  seconds: (point) => point.bestSeconds,
}

export type Series = { performedAt: string; value: number }[]

/**
 * The chart's points for one metric, sessions with nothing to say for it left out rather than
 * drawn as zero -- a gap in a line is honest, a dip to zero is a false reading.
 */
export function seriesFor(points: ExercisePoint[], metric: Metric): Series {
  return points.flatMap((point) => {
    const value = readers[metric](point)
    return value === null || Number.isNaN(value)
      ? []
      : [{ performedAt: point.performedAt, value: Math.round(value * 10) / 10 }]
  })
}

/** What changed across the range, which is the question a chart is opened to answer. */
export function changeIn(series: Series) {
  if (series.length < 2) return null

  const first = series[0].value
  const last = series[series.length - 1].value
  if (first === 0) return null

  return { from: first, to: last, percent: Math.round(((last - first) / first) * 1000) / 10 }
}
