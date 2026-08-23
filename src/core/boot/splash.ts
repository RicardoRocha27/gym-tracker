const SPLASH_ID = 'boot'
const PROGRESS_ID = 'boot-progress'

/** How far along each real boot milestone is. Nothing here is invented. */
export const bootProgress = {
  bundleReady: 0.4,
  sessionKnown: 0.7,
  contentReady: 1,
} as const

let hidden = false

/**
 * Moves the splash's progress bar. Only called for milestones that have actually happened --
 * a bar that animates on a timer is decoration pretending to be information.
 */
export function setSplashProgress(fraction: number) {
  if (hidden) return

  const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100)
  const bar = document.getElementById(PROGRESS_ID)
  bar?.style.setProperty('width', `${percent}%`)
  bar?.parentElement?.setAttribute('aria-valuenow', String(percent))
}

/**
 * Removes the splash that index.html painted before the bundle existed.
 *
 * The splash stays up until a screen says it has something to show, so there is only ever
 * one loading state -- handing over to a React copy meant two elements with slightly
 * different metrics, which read as a jump however carefully they were matched.
 *
 * Idempotent: several screens may reasonably claim readiness, and only the first counts.
 */
export function hideSplash() {
  if (hidden) return

  // Fill to 100 first and let it land: fading out from wherever the bar happened to be
  // would show a bar that never finished.
  setSplashProgress(bootProgress.contentReady)
  hidden = true

  const splash = document.getElementById(SPLASH_ID)
  if (!splash) return

  // Long enough for the fill to be seen, short enough that a loaded screen is not held back.
  setTimeout(() => {
    splash.dataset.leaving = 'true'
  }, 200)
  // transitionend would also fire for the width transition above, so the removal is timed
  // rather than event-driven: fill, hold, fade, gone. 200ms hold + 220ms fade, plus margin.
  setTimeout(() => splash.remove(), 500)
}

/** Escape hatch: no screen should be able to leave the splash up for ever. */
export function hideSplashEventually(afterMs = 8000) {
  setTimeout(hideSplash, afterMs)
}
