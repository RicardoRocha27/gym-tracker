import { WeeklyGoalCard } from '@/modules/goals/components/WeeklyGoalCard'
import { SyncRoutineActions } from '@/modules/routines/components/SyncRoutineActions'
import { WorkoutSummaryPage } from '@/modules/workouts/components/WorkoutSummaryPage'

/**
 * The only place that knows both slices exist. The summary says what the session contained;
 * this hands that to the routines slice, which decides whether a routine should follow.
 */
export function WorkoutSummaryRoute() {
  return (
    <WorkoutSummaryPage
      renderGoalProgress={() => <WeeklyGoalCard showControls={false} />}
      renderRoutineSync={({ routineId, performed, onRoutineCreated }) => (
        <SyncRoutineActions
          routineId={routineId}
          onCreated={onRoutineCreated}
          performed={performed.map((exercise) => ({
            exercise_id: exercise.exercise_id,
            name: exercise.name,
            tracking_format: exercise.tracking_format,
            rest_seconds: exercise.rest_seconds,
            set_count: exercise.set_count,
          }))}
        />
      )}
    />
  )
}
