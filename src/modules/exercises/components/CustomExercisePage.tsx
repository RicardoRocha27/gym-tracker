import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useSaveCustomExercise } from '../api/mutations/useSaveCustomExercise'
import { useExercise } from '../api/queries/useExercise'
import { type CustomExerciseInput, emptyCustomExercise } from '../schemas'
import { CustomExerciseForm } from './CustomExerciseForm'

/**
 * One page for both creating and editing: the form is the same, and only the initial values
 * and the heading differ. An id in the route means editing.
 */
export function CustomExercisePage() {
  const { t } = useTranslation('exercises')
  const navigate = useNavigate()
  const { exerciseId } = useParams()

  const { data: existing, isPending } = useExercise(exerciseId)
  const { mutate, isPending: saving, isError } = useSaveCustomExercise()

  useHideSplash(!exerciseId || !isPending)

  if (exerciseId && isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  const initial: CustomExerciseInput = existing
    ? {
        name: existing.name,
        category: existing.category,
        equipment: existing.equipment as CustomExerciseInput['equipment'],
        tracking_format: existing.tracking_format,
        primary_muscles: existing.primary_muscles as CustomExerciseInput['primary_muscles'],
        default_rest_seconds: existing.default_rest_seconds,
        notes: existing.notes ?? '',
      }
    : emptyCustomExercise

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <Link
          to={exerciseId ? `/exercises/${exerciseId}` : '/exercises'}
          className="text-muted-foreground hover:text-foreground -ml-1 flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('back')}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">
          {exerciseId ? t('editExercise') : t('createTitle')}
        </h1>
        {!exerciseId && <p className="text-muted-foreground text-sm">{t('createHint')}</p>}
      </header>

      <CustomExerciseForm
        initial={initial}
        saving={saving}
        saveError={isError}
        onSave={(input) =>
          mutate(
            { input, id: exerciseId },
            { onSuccess: (saved) => navigate(`/exercises/${saved.id}`, { replace: true }) },
          )
        }
      />
    </div>
  )
}
