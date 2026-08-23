import { describe, expect, it } from 'vitest'
import type { ExercisePoint } from '../api/types'
import { changeIn, defaultMetric, metricsFor, seriesFor } from './metrics'

const point = (over: Partial<ExercisePoint> = {}): ExercisePoint => ({
  workoutId: 'w1',
  performedAt: '2026-08-01T10:00:00Z',
  bestWeight: 60,
  bestE1rm: 80,
  bestReps: 10,
  bestSeconds: null,
  volume: 600,
  sets: 3,
  ...over,
})

describe('metricsFor', () => {
  it('offers weight figures for a loaded exercise', () => {
    expect(metricsFor('weight_reps')).toEqual(['e1rm', 'weight', 'volume'])
    expect(metricsFor('assisted_weight')).toEqual(['e1rm', 'weight', 'volume'])
  })

  it('offers reps for a bodyweight exercise, which has no weight to chart', () => {
    expect(metricsFor('reps')).toEqual(['reps', 'volume'])
  })

  it('offers time for a held exercise, which has no reps', () => {
    expect(metricsFor('time')).toEqual(['seconds'])
    expect(metricsFor('distance_time')).toEqual(['seconds'])
  })
})

describe('defaultMetric', () => {
  it('starts on the estimate, the one figure that moves with reps at the same weight', () => {
    expect(defaultMetric('weight_reps')).toBe('e1rm')
  })

  it('starts on what a held exercise actually measures', () => {
    expect(defaultMetric('time')).toBe('seconds')
  })
})

describe('seriesFor', () => {
  it('reads the chosen figure from each session', () => {
    expect(seriesFor([point(), point({ bestE1rm: 85 })], 'e1rm').map((p) => p.value)).toEqual([
      80, 85,
    ])
  })

  it('leaves out a session with nothing to say, rather than plotting zero', () => {
    // A dip to zero would read as a collapse in performance that never happened.
    expect(seriesFor([point(), point({ bestE1rm: null })], 'e1rm')).toHaveLength(1)
  })

  it('rounds, since an estimate to four decimals is false precision', () => {
    expect(seriesFor([point({ bestE1rm: 126.66666 })], 'e1rm')[0].value).toBe(126.7)
  })

  it('has nothing to plot for an exercise never done that way', () => {
    expect(seriesFor([point()], 'seconds')).toEqual([])
  })
})

describe('changeIn', () => {
  it('reports the move across the range', () => {
    expect(changeIn(seriesFor([point({ bestE1rm: 80 }), point({ bestE1rm: 88 })], 'e1rm'))).toEqual(
      {
        from: 80,
        to: 88,
        percent: 10,
      },
    )
  })

  it('reports a fall as readily as a rise', () => {
    expect(
      changeIn(seriesFor([point({ bestE1rm: 100 }), point({ bestE1rm: 90 })], 'e1rm'))?.percent,
    ).toBe(-10)
  })

  it('says nothing from a single session, which is not a change', () => {
    expect(changeIn(seriesFor([point()], 'e1rm'))).toBeNull()
  })

  it('says nothing rather than dividing by zero', () => {
    expect(
      changeIn([
        { performedAt: 'a', value: 0 },
        { performedAt: 'b', value: 5 },
      ]),
    ).toBeNull()
  })
})
