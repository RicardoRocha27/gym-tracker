import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { ExerciseListItem } from '../api/types'
import { exerciseImageUrl } from '../utils/images'
import { FavouriteButton } from './FavouriteButton'

export function ExerciseCard({ exercise }: { exercise: ExerciseListItem }) {
  const { t } = useTranslation('exercises')
  const image = exerciseImageUrl(exercise.images[0])

  return (
    <Link
      to={`/exercises/${exercise.id}`}
      className="bg-card focus-visible:ring-ring group relative block overflow-hidden rounded-2xl border outline-none focus-visible:ring-2"
    >
      <div className="bg-muted relative aspect-[16/10]">
        {image && (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        <FavouriteButton
          exerciseId={exercise.id}
          isFavourite={exercise.is_favourite}
          className="absolute top-3 right-3"
        />

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[0.7rem] font-medium text-white/90 backdrop-blur-sm">
              {exercise.equipment}
            </span>
            {exercise.owner_id && (
              <span className="bg-primary text-primary-foreground rounded-full px-2.5 py-1 text-[0.7rem] font-semibold">
                {t('custom')}
              </span>
            )}
          </div>
          <h3 className="text-base leading-tight font-semibold break-words text-white">
            {exercise.name}
          </h3>
          <p className="text-xs text-white/70">{exercise.primary_muscles.join(' · ')}</p>
        </div>
      </div>
    </Link>
  )
}
