import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/vendor/empty'
import { Field, FieldLabel } from '@/components/vendor/field'
import { NativeSelect } from '@/components/vendor/native-select'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useProgressSelection } from '../hooks/useProgressSelection'
import type { Metric } from '../utils/metrics'
import { ExerciseTrendChart } from './ExerciseTrendChart'

/** One exercise, one measure, one line. */
export function ProgressPage() {
  const { t, i18n } = useTranslation('progress')
  const progress = useProgressSelection()

  useHideSplash(!progress.isPending)

  if (progress.isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  if (!progress.selected) {
    return (
      <div className="flex flex-col gap-5 p-6">
        <div className="flex min-h-11 items-center">
          <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
        </div>
        <Empty className="min-h-[50dvh]">
          <EmptyHeader>
            <EmptyTitle>{t('emptyTitle')}</EmptyTitle>
            <EmptyDescription>{t('emptyHint')}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  const unit = progress.metric === 'reps' ? t('unit_reps') : t('unit_kg')
  const formatValue = (value: number) =>
    progress.metric === 'seconds' ? `${value}s` : `${value} ${unit}`

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' }).format(new Date(iso))

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex min-h-11 items-center">
        <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Field className="min-w-0 flex-1">
          <FieldLabel htmlFor="progress-exercise">{t('exerciseLabel')}</FieldLabel>
          <NativeSelect
            id="progress-exercise"
            value={progress.selected.exerciseId}
            onChange={(event) => progress.selectExercise(event.target.value)}
          >
            {progress.exercises.map((exercise) => (
              <option key={exercise.exerciseId} value={exercise.exerciseId}>
                {exercise.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field className="min-w-0 flex-1">
          <FieldLabel htmlFor="progress-measure">{t('metricLabel')}</FieldLabel>
          <NativeSelect
            id="progress-measure"
            value={progress.metric ?? ''}
            onChange={(event) => progress.selectMetric(event.target.value as Metric)}
          >
            {progress.available.map((option) => (
              <option key={option} value={option}>
                {t(`metric_${option}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {progress.pointsPending ? (
        <div className="flex h-56 items-center justify-center">
          <Spinner label={t('loading')} />
        </div>
      ) : progress.series.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('noPoints')}</p>
      ) : (
        <>
          <ExerciseTrendChart
            series={progress.series}
            formatValue={formatValue}
            formatDate={formatDate}
          />

          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">
              {progress.change === null
                ? t('onePoint')
                : progress.change.percent > 0
                  ? t('changeUp', { percent: progress.change.percent })
                  : progress.change.percent < 0
                    ? t('changeDown', { percent: Math.abs(progress.change.percent) })
                    : t('changeFlat')}
            </p>
            <p className="text-muted-foreground text-xs">
              {t('sessionCount', { count: progress.sessions })}
              {progress.metric === 'e1rm' && ` · ${t('estimateNote')}`}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
