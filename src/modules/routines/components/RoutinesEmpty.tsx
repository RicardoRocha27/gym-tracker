import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/vendor/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/vendor/empty'
import { paths } from '@/core/navigation/routes'
import { RoutinesArt } from './RoutinesArt'

export function RoutinesEmpty() {
  const { t } = useTranslation('routines')

  return (
    <Empty className="min-h-[52dvh]">
      <EmptyHeader>
        <EmptyMedia>
          <RoutinesArt />
        </EmptyMedia>
        <EmptyTitle>{t('emptyTitle')}</EmptyTitle>
        <EmptyDescription>{t('emptyHint')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild className="h-11 rounded-full">
          <Link to={paths.newRoutine}>{t('createFirst')}</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
