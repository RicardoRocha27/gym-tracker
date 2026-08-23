import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Button } from '@/components/vendor/button'
import { paths } from '@/core/navigation/routes'
import { useStartWorkout } from '../api/mutations/useStartWorkout'
import { useActiveWorkout } from '../api/queries/useActiveWorkout'

/**
 * Shows Resume rather than Start when a workout is already in progress. The database allows
 * one at a time, so the alternative is letting the reader press Start and explaining the
 * refusal afterwards -- the state is worth showing before the tap, not after it.
 */
export function StartWorkoutButton({ routineId }: { routineId?: string }) {
  const { t } = useTranslation('workouts')
  const navigate = useNavigate()
  const { data: active } = useActiveWorkout()
  const { mutate, isPending, isError } = useStartWorkout()

  const inProgress = Boolean(active)

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        className="h-13 rounded-full"
        disabled={isPending}
        onClick={() =>
          inProgress
            ? navigate(paths.workout)
            : mutate(routineId, { onSuccess: () => navigate(paths.workout) })
        }
      >
        <Play className="size-4" aria-hidden />
        {isPending ? t('starting') : inProgress ? t('resumeWorkout') : t('startWorkout')}
      </Button>

      {isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('startFailed')}
        </p>
      )}
    </div>
  )
}
