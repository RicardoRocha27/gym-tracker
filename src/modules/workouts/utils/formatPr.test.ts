import { describe, expect, it } from 'vitest'
import { formatPr } from './formatPr'

describe('formatPr', () => {
  it('reads a weight record in kilos', () => {
    expect(formatPr('weight', 62.5, 60)).toEqual({
      key: 'prWeight',
      values: { value: 62.5, previous: 60 },
    })
  })

  it('rounds an estimated one-rep max, which is never exact to four places', () => {
    expect(formatPr('e1rm', 126.66666666, 116.66666666)).toEqual({
      key: 'prE1rm',
      values: { value: 126.7, previous: 116.7 },
    })
  })

  it('reads a reps record as a count', () => {
    expect(formatPr('reps', 12, 10)).toEqual({
      key: 'prReps',
      values: { value: 12, previous: 10 },
    })
  })

  it('reads a time record as a duration, not as a number of seconds', () => {
    expect(formatPr('seconds', 90, 60)).toEqual({
      key: 'prSeconds',
      values: { value: '1:30', previous: '1:00' },
    })
  })
})
