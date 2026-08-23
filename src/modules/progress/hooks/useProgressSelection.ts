import { useQueryState } from 'nuqs'
import { useExerciseHistory } from '../api/queries/useExerciseHistory'
import { useTrainedExercises } from '../api/queries/useTrainedExercises'
import { changeIn, defaultMetric, type Metric, metricsFor, seriesFor } from '../utils/metrics'

/**
 * Which exercise is being looked at and how it is measured, both in the URL -- so the back
 * button walks between charts and one can be returned to.
 *
 * The exercise falls back to the most recently trained, which is the one most likely to be
 * asked about.
 */
export function useProgressSelection() {
  const { exercises, isPending } = useTrainedExercises()
  const [exerciseId, setExerciseId] = useQueryState('exercise')
  const [metricParam, setMetric] = useQueryState('measure')

  const selected = exercises.find((entry) => entry.exerciseId === exerciseId) ?? exercises[0]
  const available = selected ? metricsFor(selected.trackingFormat) : []

  // A measure left in the URL from another exercise may not apply to this one.
  const metric =
    available.find((option) => option === metricParam) ??
    (selected ? defaultMetric(selected.trackingFormat) : null)

  const { points, isPending: pointsPending } = useExerciseHistory(selected?.exerciseId)
  const series = metric ? seriesFor(points, metric) : []

  return {
    exercises,
    selected,
    metric,
    available,
    series,
    change: changeIn(series),
    sessions: points.length,
    isPending,
    pointsPending: pointsPending && Boolean(selected),

    selectExercise: (id: string) => {
      setExerciseId(id)
      // Cleared rather than carried: the measure that applied to the last exercise may not
      // exist for this one, and a stale param would quietly plot a different line.
      setMetric(null)
    },
    selectMetric: (next: Metric) => setMetric(next),
  }
}
