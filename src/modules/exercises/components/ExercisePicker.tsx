import { Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/vendor/dialog'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/vendor/drawer'
import { useIsMobile } from '@/lib/hooks/use-mobile'
import { useIncrementalReveal } from '@/lib/hooks/useIncrementalReveal'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useExercises } from '../api/queries/useExercises'
import { type ExerciseListItem, emptyFilters } from '../api/types'
import { exerciseImageUrl } from '../utils/images'

/**
 * Picks one exercise out of the library. Owned by this slice because it is this slice's data;
 * whoever needs a picked exercise is handed the component rather than importing the query.
 *
 * Search only, no filter panel: this opens on top of something else the user is building, so
 * the fastest route back out is typing a name.
 */
export function ExercisePicker({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (exercise: ExerciseListItem) => void
}) {
  const { t } = useTranslation('exercises')
  const isMobile = useIsMobile()
  const [search, setSearch] = useState('')
  const { exercises, isPending } = useExercises({ ...emptyFilters, search })

  // The whole matching set is already in hand, so this only controls how much reaches the
  // DOM. A hard cap hid the rest of the library behind a search box; revealing on scroll
  // means browsing works too.
  const { count, hasMore, revealMore } = useIncrementalReveal(exercises.length, 20)
  const sentinelRef = useOnVisible<HTMLLIElement>(revealMore, {
    enabled: hasMore,
    rootMargin: '120px',
  })

  const body = (
    <div className="flex flex-col gap-3">
      <div className="bg-card/50 flex h-12 items-center gap-3 rounded-full border border-white/15 px-4">
        <Search className="text-muted-foreground size-[1.1rem] shrink-0" aria-hidden />
        {/* No autoFocus: the dialog moves focus to its first focusable element, which is
            this input, so the attribute only adds a way to hijack focus elsewhere. */}
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('pickerHint')}
          aria-label={t('pickerHint')}
          className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-base outline-none md:text-sm"
        />
      </div>

      <ul className="flex max-h-[55dvh] flex-col gap-1 overflow-y-auto overscroll-contain">
        {!isPending && exercises.length === 0 && (
          <li className="text-muted-foreground py-6 text-center text-sm">{t('pickerEmpty')}</li>
        )}
        {exercises.slice(0, count).map((exercise) => (
          <li key={exercise.id}>
            <button
              type="button"
              onClick={() => {
                onPick(exercise)
                onOpenChange(false)
                setSearch('')
              }}
              className="hover:bg-card flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors"
            >
              {/* A name alone is hard to match against a machine you are standing in front
                  of, and the catalogue ships two photos per exercise. */}
              <span className="bg-muted size-11 shrink-0 overflow-hidden rounded-lg">
                {exerciseImageUrl(exercise.images[0]) && (
                  <img
                    src={exerciseImageUrl(exercise.images[0])}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                )}
              </span>

              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{exercise.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {exercise.equipment} · {exercise.primary_muscles.join(', ')}
                </span>
              </span>
            </button>
          </li>
        ))}

        {hasMore && (
          <li ref={sentinelRef} className="flex justify-center py-3">
            <Spinner label={t('loading')} />
          </li>
        )}
      </ul>
    </div>
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>{t('pickerTitle')}</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-8">{body}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('pickerTitle')}</DialogTitle>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  )
}
