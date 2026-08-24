import { describe, expect, it } from 'vitest'
import { daysLeftInWeek, weekRange } from './weekRange'

const local = (iso: string) => new Date(iso)

describe('weekRange', () => {
  it('starts on Monday at midnight, local', () => {
    // Wednesday 26 August 2026.
    const { from } = weekRange(new Date(2026, 7, 26, 14, 30))
    const start = local(from)

    expect(start.getDay()).toBe(1)
    expect(start.getDate()).toBe(24)
    expect([start.getHours(), start.getMinutes()]).toEqual([0, 0])
  })

  it('keeps Sunday in the week it was trained in', () => {
    // Sunday is the last day of a Monday-first week, not the first day of the next one.
    const sunday = new Date(2026, 7, 30, 20, 0)
    const { from } = weekRange(sunday)

    expect(local(from).getDate()).toBe(24)
  })

  it('treats Monday itself as the start of its own week', () => {
    const { from } = weekRange(new Date(2026, 7, 24, 6, 0))
    expect(local(from).getDate()).toBe(24)
  })

  it('spans seven days', () => {
    const { from, to } = weekRange(new Date(2026, 7, 26))
    const days = (local(to).getTime() - local(from).getTime()) / 86_400_000

    // 7 in a normal week; a daylight saving week is 6.958 or 7.042, and still one week.
    expect(days).toBeGreaterThan(6.9)
    expect(days).toBeLessThan(7.1)
  })

  it('crosses a month boundary without leaving the week', () => {
    // Tuesday 1 September 2026 belongs to the week starting Monday 31 August.
    const { from } = weekRange(new Date(2026, 8, 1, 9, 0))
    const start = local(from)

    expect(start.getMonth()).toBe(7)
    expect(start.getDate()).toBe(31)
  })
})

describe('daysLeftInWeek', () => {
  it('counts today as still to come', () => {
    expect(daysLeftInWeek(new Date(2026, 7, 24))).toBe(7)
  })

  it('leaves one day on Sunday', () => {
    expect(daysLeftInWeek(new Date(2026, 7, 30))).toBe(1)
  })

  it('leaves five on a Wednesday', () => {
    expect(daysLeftInWeek(new Date(2026, 7, 26))).toBe(5)
  })
})
