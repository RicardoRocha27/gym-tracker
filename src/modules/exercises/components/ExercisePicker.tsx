import { ArrowLeft, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/vendor/dialog'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/vendor/drawer'
import { useIsMobile } from '@/lib/hooks/use-mobile'
import { useIncrementalReveal } from '@/lib/hooks/useIncrementalReveal'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useSaveCustomExercise } from '../api/mutations/useSaveCustomExercise'
import { useExercises } from '../api/queries/useExercises'
import { type ExerciseListItem, emptyFilters } from '../api/types'
import { emptyCustomExercise } from '../schemas'
import { exerciseImageUrl } from '../utils/images'
import { CustomExerciseForm } from './CustomExerciseForm'

/**
 * Picks one exercise out of the library. Owned by this slice because it is this slice's data;
 * whoever needs a picked exercise is handed the component rather than importing the query.
 *
 * Search only, no filter panel: this opens on top of something else the user is building, so
 * the fastest route back out is typing a name.
 *
 * An exercise the library does not have can be created here rather than somewhere else. The
 * alternative was leaving the routine or the workout, creating it, and coming back to find the
 * place again -- and the reason to create one is almost always that it is missing from a list
 * being built right now.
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
  const [creating, setCreating] = useState(false)
  const save = useSaveCustomExercise()
  const { exercises, isPending } = useExercises({ ...emptyFilters, search })

  // The whole matching set is already in hand, so this only controls how much reaches the
  // DOM. A hard cap hid the rest of the library behind a search box; revealing on scroll
  // means browsing works too.
  const { count, hasMore, revealMore } = useIncrementalReveal(exercises.length, 20)
  const sentinelRef = useOnVisible<HTMLLIElement>(revealMore, {
    enabled: hasMore,
    rootMargin: '120px',
  })

  const close = () => {
    onOpenChange(false)
    setSearch('')
    setCreating(false)
  }

  /**
   * A created exercise is picked immediately. Anyone creating one from here is filling a hole
   * in the list they are building, so making them find it again would be asking twice.
   */
  const create = (input: Parameters<typeof save.mutate>[0]['input']) =>
    save.mutate(
      { input },
      {
        onSuccess: (exercise) => {
          onPick({ ...exercise, is_favourite: false })
          close()
        },
      },
    )

  const body = creating ? (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setCreating(false)}
        className="text-muted-foreground hover:text-foreground -ml-1 flex w-fit items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t('pickerBackToSearch')}
      </button>

      <div className="max-h-[60dvh] overflow-y-auto overscroll-contain pr-1">
        <CustomExerciseForm
          // What was typed is what is being created, so it is already filled in.
          initial={{ ...emptyCustomExercise, name: search.trim() }}
          onSave={create}
          saving={save.isPending}
          saveError={save.isError}
        />
      </div>
    </div>
  ) : (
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
                close()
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

        {/* Under the results as well as under an empty one: the list having matches does not
            mean it has the right one. */}
        {!isPending && (
          <li>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="text-primary hover:bg-card flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left text-sm font-medium transition-colors"
            >
              <span className="border-primary/40 grid size-11 shrink-0 place-items-center rounded-lg border border-dashed">
                <Plus className="size-4" aria-hidden />
              </span>
              {search.trim()
                ? t('pickerCreateNamed', { name: search.trim() })
                : t('pickerCreateNew')}
            </button>
          </li>
        )}
      </ul>
    </div>
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>{creating ? t('pickerCreateTitle') : t('pickerTitle')}</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-8">{body}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{creating ? t('pickerCreateTitle') : t('pickerTitle')}</DialogTitle>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  )
}
