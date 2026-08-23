import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { useSaveRoutine } from '../api/mutations/useSaveRoutine'
import { useRoutine } from '../api/queries/useRoutine'
import { emptyRoutineDraft, type PickedExercise, type RoutineDraft } from '../schemas'
import { routineToDraft } from '../utils/toDraft'
import { RoutineBuilderForm } from './RoutineBuilderForm'

/**
 * One page for creating and editing, as with exercises: the form is identical and only the
 * initial values and heading differ. An id in the route means editing.
 */
export function RoutineBuilderPage({
  renderPicker,
}: {
  renderPicker: (props: { onPick: (exercise: PickedExercise) => void }) => React.ReactNode
}) {
  const { t } = useTranslation('routines')
  const navigate = useNavigate()
  const { routineId } = useParams()

  const { data: existing, isPending } = useRoutine(routineId)
  const { mutate, isPending: saving, isError } = useSaveRoutine()

  useHideSplash(!routineId || !isPending)

  if (routineId && isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  const initial: RoutineDraft = existing ? routineToDraft(existing) : emptyRoutineDraft

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <Link
          to={routineId ? `${paths.routines}/${routineId}` : paths.routines}
          className="text-muted-foreground hover:text-foreground -ml-1 flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('back')}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">
          {routineId ? t('builderTitleEdit') : t('builderTitleNew')}
        </h1>
      </header>

      <RoutineBuilderForm
        initial={initial}
        saving={saving}
        saveError={isError}
        renderPicker={renderPicker}
        onSave={(draft) =>
          mutate(
            { draft, id: routineId },
            { onSuccess: (id) => navigate(`${paths.routines}/${id}`, { replace: true }) },
          )
        }
      />
    </div>
  )
}
