import { describe, expect, it } from 'vitest'
import { localDayKey, monthGrid, monthRange, shiftMonth, workoutDayKey } from './calendarDays'

describe('localDayKey', () => {
  it('pads, so days sort as text', () => {
    expect(localDayKey(new Date(2026, 7, 3))).toBe('2026-08-03')
  })
})

describe('workoutDayKey', () => {
  it('reads a local evening as that evening, not the next UTC day', () => {
    // Constructed in local time, which is how the reader experienced it.
    const late = new Date(2026, 7, 23, 23, 30)
    expect(workoutDayKey(late.toISOString())).toBe('2026-08-23')
  })

  it('is null for something unparseable rather than a wrong day', () => {
    expect(workoutDayKey('not a date')).toBeNull()
  })
})

describe('monthGrid', () => {
  it('is always seven wide', () => {
    for (const week of monthGrid(2026, 8)) expect(week).toHaveLength(7)
  })

  it('starts the week on Monday', () => {
    // 1 August 2026 is a Saturday, so its week runs from Monday 27 July.
    expect(monthGrid(2026, 8)[0][0].key).toBe('2026-07-27')
  })

  it('fills the edges with real neighbouring days rather than blanks', () => {
    const first = monthGrid(2026, 8)[0]
    expect(first[0]).toMatchObject({ day: 27, inMonth: false })
    expect(first[5]).toMatchObject({ day: 1, inMonth: true })
  })

  it('covers every day of the month exactly once', () => {
    const inMonth = monthGrid(2026, 8)
      .flat()
      .filter((cell) => cell.inMonth)
    expect(inMonth).toHaveLength(31)
    expect(new Set(inMonth.map((cell) => cell.key)).size).toBe(31)
  })

  it('handles a February that starts on a Monday in five rows', () => {
    // 1 February 2027 is a Monday and the month has 28 days: exactly four weeks.
    const weeks = monthGrid(2027, 2)
    expect(weeks[0][0].key).toBe('2027-02-01')
    expect(weeks).toHaveLength(4)
  })

  it('handles a leap February', () => {
    const days = monthGrid(2028, 2)
      .flat()
      .filter((cell) => cell.inMonth)
    expect(days).toHaveLength(29)
  })

  it('spans a year boundary without losing December or January', () => {
    expect(
      monthGrid(2026, 12)
        .flat()
        .filter((c) => c.inMonth),
    ).toHaveLength(31)
    expect(
      monthGrid(2027, 1)
        .flat()
        .filter((c) => c.inMonth),
    ).toHaveLength(31)
  })
})

describe('shiftMonth', () => {
  it('walks back into the previous year', () => {
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 })
  })

  it('walks forward into the next year', () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 })
  })

  it('does not let a long month roll into the wrong one', () => {
    // Stepping back from March must land in February, not in March again via the 31st.
    expect(shiftMonth(2026, 3, -1)).toEqual({ year: 2026, month: 2 })
  })
})

describe('monthRange', () => {
  it('reaches either side of the month, so a local edge day is included', () => {
    const { from, to } = monthRange(2026, 8)
    expect(new Date(from).getTime()).toBeLessThan(new Date(2026, 7, 1).getTime())
    expect(new Date(to).getTime()).toBeGreaterThan(new Date(2026, 7, 31).getTime())
  })
})
