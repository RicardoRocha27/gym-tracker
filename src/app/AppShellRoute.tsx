import { AppShell } from '@/core/navigation/components/AppShell'
import { ActiveWorkoutBanner } from '@/modules/workouts/components/ActiveWorkoutBanner'

/**
 * The shell lives in core and may not import a feature, so the banner is passed in here --
 * the same slot arrangement as the routine builder's exercise picker.
 */
export function AppShellRoute() {
  return <AppShell banner={<ActiveWorkoutBanner />} />
}
