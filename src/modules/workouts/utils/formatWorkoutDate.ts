/**
 * A workout's date in the reader's language, with the weekday -- a training log is read by
 * weekday ("that was my Monday push"), not by date alone.
 *
 * Returns an empty string for anything unparseable rather than "Invalid Date".
 */
export function formatWorkoutDate(iso: string | null | undefined, locale: string) {
  if (!iso) return ''

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}
