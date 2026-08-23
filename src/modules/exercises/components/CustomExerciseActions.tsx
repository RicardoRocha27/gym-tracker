import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/vendor/alert-dialog'
import { Button } from '@/components/vendor/button'
import { paths } from '@/core/navigation/routes'
import { useDeleteCustomExercise } from '../api/mutations/useDeleteCustomExercise'

/**
 * Only rendered for an exercise the user owns -- the curated catalogue is shared, and RLS
 * would reject the write anyway, so offering the buttons would be offering a dead end.
 */
export function CustomExerciseActions({ exerciseId }: { exerciseId: string }) {
  const { t } = useTranslation('exercises')
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const { mutate, isPending, isError } = useDeleteCustomExercise()

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Button asChild variant="secondary" className="h-11 flex-1 rounded-full">
          <Link to={`${paths.exercises}/${exerciseId}/edit`}>
            <Pencil className="size-4" aria-hidden />
            {t('editExercise')}
          </Link>
        </Button>

        <Button
          variant="secondary"
          aria-label={t('delete')}
          onClick={() => setConfirming(true)}
          className="text-destructive hover:text-destructive h-11 w-11 shrink-0 rounded-full"
        >
          <Trash2 className="size-4" aria-hidden />
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('deleteFailed')}
        </p>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={() =>
                mutate(exerciseId, {
                  onSuccess: () => navigate(paths.exercises, { replace: true }),
                })
              }
            >
              {isPending ? t('deleting') : t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
