import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useGoBack } from '@/core/navigation/hooks/useGoBack'
import { paths } from '@/core/navigation/routes'
import { useExercise } from '../api/queries/useExercise'
import { exerciseImageUrl } from '../utils/images'
import { CustomExerciseActions } from './CustomExerciseActions'

export function ExerciseDetailPage() {
  const { t } = useTranslation('exercises')
  const { exerciseId } = useParams()
  const { data: exercise, isPending, isError } = useExercise(exerciseId)
  const goBack = useGoBack(paths.exercises)

  // Deep-linking straight to a detail page: the splash covers this fetch too.
  useHideSplash(!isPending)

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  if (isError || !exercise) {
    return <p className="text-muted-foreground p-6">{t('failed')}</p>
  }

  const image = exerciseImageUrl(exercise.images[0])

  return (
    <article className="flex flex-col">
      <div className="bg-muted relative aspect-[4/3] sm:aspect-[21/9]">
        {image && <img src={image} alt="" className="size-full object-cover" />}
        {/* History, not a fixed destination: reached from a routine, this used to send the
            reader to the exercise list rather than back where they were. */}
        <button
          type="button"
          onClick={goBack}
          aria-label={t('back')}
          className="absolute top-4 left-4 rounded-full bg-black/55 p-2.5 text-white backdrop-blur-sm"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </button>
      </div>

      {/* A sheet with its own background, rather than text laid over the image edge: the
          overlap is what was clipping long names against the photo. */}
      <div className="bg-background relative z-10 -mt-7 flex flex-col gap-6 rounded-t-3xl px-6 pt-7 pb-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.02em] break-words">
            {exercise.name}
          </h1>
          {exercise.alt_name && (
            <p className="text-muted-foreground text-sm">{exercise.alt_name}</p>
          )}
        </header>

        {exercise.owner_id && <CustomExerciseActions exerciseId={exercise.id} />}

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Fact label={t('equipment')} value={exercise.equipment} />
          <Fact label={t('trackingFormat')} value={t(exercise.tracking_format)} />
          <Fact
            label={t('restSeconds')}
            value={t('seconds', { count: exercise.default_rest_seconds })}
          />
        </dl>

        <section className="flex flex-col gap-2">
          <Muscles label={t('primaryMuscles')} muscles={exercise.primary_muscles} />
          {exercise.secondary_muscles.length > 0 && (
            <Muscles label={t('secondaryMuscles')} muscles={exercise.secondary_muscles} />
          )}
          {exercise.is_unilateral && (
            <p className="text-muted-foreground mt-1 text-sm">{t('unilateral')}</p>
          )}
        </section>

        {exercise.notes && (
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{t('notesLabel')}</h2>
            <p className="text-[0.9375rem] leading-relaxed whitespace-pre-line">{exercise.notes}</p>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t('instructions')}</h2>
          {exercise.instructions.length > 0 ? (
            <ol className="flex flex-col gap-3">
              {exercise.instructions.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="bg-muted text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums">
                    {index + 1}
                  </span>
                  <p className="text-[0.9375rem] leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted-foreground text-sm">{t('noInstructions')}</p>
          )}
        </section>
      </div>
    </article>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card flex flex-col gap-1 rounded-xl border p-3">
      <dt className="text-muted-foreground text-xs tracking-wide uppercase">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  )
}

function Muscles({ label, muscles }: { label: string; muscles: string[] }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="text-muted-foreground text-xs tracking-wide uppercase">{label}</span>
      <span className="text-sm">{muscles.join(', ')}</span>
    </div>
  )
}
