import { RotateCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/vendor/empty'
import { LoadFailedArt } from './ExerciseArt'

export function ExercisesLoadFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('exercises')

  return (
    <Empty className="min-h-[52dvh]">
      <EmptyHeader>
        <EmptyMedia>
          <LoadFailedArt />
        </EmptyMedia>
        <EmptyTitle>{t('failed')}</EmptyTitle>
        <EmptyDescription>{t('failedHint')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="secondary" className="rounded-full" onClick={onRetry}>
          <RotateCw className="size-4" aria-hidden />
          {t('retry')}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
