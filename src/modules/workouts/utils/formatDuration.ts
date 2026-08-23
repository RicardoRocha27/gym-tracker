/** Seconds as m:ss, so 90 reads as 1:30 rather than as a number to divide in your head. */
export function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
