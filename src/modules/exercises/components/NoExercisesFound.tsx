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
import { NoExercisesArt } from './NoExercisesArt'

/**
 * Deliberately does not echo the search term. With several filters active it would name
 * only one of the reasons nothing matched, and the term is already on screen in the field
 * directly above. It also kept an unbroken string out of the heading, which was widening
 * the page.
 */
export function NoExercisesFound({
  onClear,
  showClear,
}: {
  onClear: () => void
  showClear: boolean
}) {
  const { t } = useTranslation('exercises')

  return (
    // min-h rather than flex-1: the height chain above this is not constrained, so leaning
    // on it to centre would leave the block hugging the filters.
    <Empty className="min-h-[52dvh]">
      <EmptyHeader>
        <EmptyMedia>
          <NoExercisesArt />
        </EmptyMedia>
        <EmptyTitle>{t('emptyTitle')}</EmptyTitle>
        <EmptyDescription>{t('emptyHint')}</EmptyDescription>
      </EmptyHeader>
      {showClear && (
        <EmptyContent>
          <Button variant="secondary" className="rounded-full" onClick={onClear}>
            {t('clearFilters')}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
