import { RoutineDetailPage } from '@/modules/routines/components/RoutineDetailPage'
import { StartWorkoutButton } from '@/modules/workouts/components/StartWorkoutButton'

/**
 * Routines and workouts do not know about each other. This is where a routine's page gains the
 * action that starts one.
 */
export function RoutineDetailRoute() {
  return (
    <RoutineDetailPage
      renderStartAction={({ routineId }) => <StartWorkoutButton routineId={routineId} />}
    />
  )
}
