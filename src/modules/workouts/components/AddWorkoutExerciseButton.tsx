import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'

/** Opens the exercise picker. Lives here so app/ can hand it the library's own picker. */
export function AddWorkoutExerciseButton({
  onClick,
  pending,
}: {
  onClick: () => void
  pending?: boolean
}) {
  const { t } = useTranslation('workouts')

  return (
    <Button
      type="button"
      variant="secondary"
      className="h-11 rounded-full"
      onClick={onClick}
      disabled={pending}
    >
      <Plus className="size-4" aria-hidden />
      {pending ? t('adding') : t('addExercise')}
    </Button>
  )
}
