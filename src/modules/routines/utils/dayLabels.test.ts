import { describe, expect, it } from 'vitest'
import { dayLabelKeys, isIsoWeekday } from './dayLabels'

describe('isIsoWeekday', () => {
  it('accepts Monday through Sunday', () => {
    expect([1, 2, 3, 4, 5, 6, 7].every(isIsoWeekday)).toBe(true)
  })

  it('rejects null, which is how "no particular day" is stored', () => {
    expect(isIsoWeekday(null)).toBe(false)
  })

  it('rejects values the column would not hold', () => {
    expect(isIsoWeekday(0)).toBe(false)
    expect(isIsoWeekday(8)).toBe(false)
    expect(isIsoWeekday(1.5)).toBe(false)
  })

  it('has a label key for every day', () => {
    expect(Object.keys(dayLabelKeys)).toHaveLength(7)
  })
})
