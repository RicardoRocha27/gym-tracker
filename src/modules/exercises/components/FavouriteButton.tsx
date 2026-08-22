import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useToggleFavourite } from '../api/mutations/useToggleFavourite'

export function FavouriteButton({
  exerciseId,
  isFavourite,
  className,
}: {
  exerciseId: string
  isFavourite: boolean
  className?: string
}) {
  const { t } = useTranslation('exercises')
  const { mutate } = useToggleFavourite()

  return (
    <button
      type="button"
      aria-label={t(isFavourite ? 'unfavourite' : 'favourite')}
      aria-pressed={isFavourite}
      // The card is a link; without this the tap would navigate instead of toggling.
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        mutate({ exerciseId, favourite: !isFavourite })
      }}
      className={cn(
        'grid size-9 place-items-center rounded-full bg-black/55 backdrop-blur-sm transition-colors',
        isFavourite ? 'text-primary' : 'text-white/70 hover:text-white',
        className,
      )}
    >
      <Star className={cn('size-[1.1rem]', isFavourite && 'fill-current')} aria-hidden />
    </button>
  )
}
