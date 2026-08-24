/**
 * The local week a moment falls in, Monday to Monday, as instants.
 *
 * Monday because that is the week the routines slice plans against, and because a week that
 * turns over on Sunday night would move a Sunday session into the period after the one it was
 * trained in.
 *
 * Built from local parts rather than by subtracting hours: a week that contains a daylight
 * saving change is 23 or 25 hours longer, and arithmetic on the instant would put the boundary
 * an hour into Sunday or an hour into Tuesday.
 */
export function weekRange(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset(now))
  const next = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7)

  return { from: monday.toISOString(), to: next.toISOString() }
}

/** How many days back Monday is. getDay() is Sunday-based, which puts Sunday six days in. */
function mondayOffset(date: Date) {
  return (date.getDay() + 6) % 7
}

/** Days left in the week including today, which is what "still time" means. */
export function daysLeftInWeek(now = new Date()) {
  return 7 - mondayOffset(now)
}
