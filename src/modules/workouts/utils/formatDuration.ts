/**
 * Seconds as m:ss, so 90 reads as 1:30 rather than as a number to divide in your head.
 *
 * Hours appear only once there are any: a rest is never that long, and a workout that ran
 * ninety minutes should not read as 90:00.
 */
export function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const paddedSeconds = String(seconds).padStart(2, '0')

  if (hours === 0) return `${minutes}:${paddedSeconds}`

  return `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`
}
