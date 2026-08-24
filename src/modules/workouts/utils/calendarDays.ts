export type CalendarCell = {
  /** The local day, as YYYY-MM-DD. What a workout's day is matched against. */
  key: string
  day: number
  /** False for the days either side that fill the first and last weeks. */
  inMonth: boolean
}

/** A local date as YYYY-MM-DD, without going through UTC. */
export function localDayKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/**
 * Which local day an instant falls on.
 *
 * Converted here rather than in the query: a workout at 23:30 belongs to that evening for the
 * person who trained, and the database only knows the instant. Asking Postgres would mean
 * telling it a timezone the app does not hold.
 */
export function workoutDayKey(startedAt: string) {
  const date = new Date(startedAt)

  return Number.isNaN(date.getTime()) ? null : localDayKey(date)
}

/**
 * A month as weeks of seven, Monday first -- matching the ISO weekday the routines slice
 * already plans against, rather than shifting the grid with the reader's language.
 *
 * The weeks either side are filled with real neighbouring days rather than blanks, so the grid
 * is always seven wide and a day near the edge of a month still reads as a date.
 */
export function monthGrid(year: number, month: number): CalendarCell[][] {
  const first = new Date(year, month - 1, 1)
  // getDay() is Sunday-based; this shifts it so Monday is 0.
  const lead = (first.getDay() + 6) % 7

  const start = new Date(year, month - 1, 1 - lead)
  const weeks: CalendarCell[][] = []

  const cursor = new Date(start)
  while (true) {
    const week: CalendarCell[] = []
    for (let index = 0; index < 7; index += 1) {
      week.push({
        key: localDayKey(cursor),
        day: cursor.getDate(),
        inMonth: cursor.getMonth() === month - 1,
      })
      cursor.setDate(cursor.getDate() + 1)
    }
    weeks.push(week)

    // Stops as soon as the month is behind us, so a short month is five rows rather than six.
    if (cursor.getMonth() !== month - 1 && cursor > new Date(year, month, 0)) break
  }

  return weeks
}

/** The month before or after, without letting a 31st roll into the wrong one. */
export function shiftMonth(year: number, month: number, by: number) {
  const shifted = new Date(year, month - 1 + by, 1)

  return { year: shifted.getFullYear(), month: shifted.getMonth() + 1 }
}

/** The instants a month spans, widened a day each side so a local edge day is not missed. */
export function monthRange(year: number, month: number) {
  return {
    from: new Date(year, month - 1, 0).toISOString(),
    to: new Date(year, month, 2).toISOString(),
  }
}
