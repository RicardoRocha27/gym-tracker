import { describe, expect, it } from 'vitest'
import { formatWorkoutDate } from './formatWorkoutDate'

describe('formatWorkoutDate', () => {
  it('includes the weekday, the day and the year', () => {
    const formatted = formatWorkoutDate('2026-08-23T10:00:00Z', 'en')
    expect(formatted).toContain('2026')
    expect(formatted).toContain('23')
    expect(formatted).toMatch(/[A-Za-z]{3}/)
  })

  it('follows the reader language', () => {
    expect(formatWorkoutDate('2026-08-23T10:00:00Z', 'pt')).not.toBe(
      formatWorkoutDate('2026-08-23T10:00:00Z', 'en'),
    )
  })

  it('is blank rather than "Invalid Date" for something unparseable', () => {
    expect(formatWorkoutDate('nonsense', 'en')).toBe('')
    expect(formatWorkoutDate(null, 'en')).toBe('')
    expect(formatWorkoutDate(undefined, 'en')).toBe('')
  })
})
