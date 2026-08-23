import { useState } from 'react'
import { useSaveRoutine } from '../api/mutations/useSaveRoutine'
import { useRoutine } from '../api/queries/useRoutine'
import { draftDiffers, type PerformedExercise, syncDraft } from '../utils/syncDraft'
import { routineToDraft } from '../utils/toDraft'

/**
 * Offers to bring a routine in line with a session that did not follow it.
 *
 * `differs` is what decides whether to offer at all, so a workout performed exactly as planned
 * says nothing -- the offer only appears when there is something to accept.
 */
export function useSyncRoutine(
  routineId: string | undefined,
  performed: PerformedExercise[],
  /** Told what was created, so whoever cares can follow it. This slice does not know who. */
  onCreated?: (routine: { id: string; name: string }) => void,
) {
  const { data: routine } = useRoutine(routineId)
  const save = useSaveRoutine()
  const [saved, setSaved] = useState<'updated' | 'created' | null>(null)

  const draft = routine ? routineToDraft(routine) : null
  const differs = draft ? draftDiffers(draft, performed) : false

  return {
    name: routine?.name ?? '',
    /** False while the routine loads, so nothing flashes before it is known to differ. */
    differs: differs && saved === null,
    saved,
    pending: save.isPending,
    isError: save.isError,

    update: () => {
      if (!draft || !routineId) return

      const next = syncDraft(draft, performed)
      // Refused rather than saved: a routine with no exercises is not a plan, and this write
      // replaces the routine's contents. The offer is already hidden in this case -- this is
      // the second lock on the door that deletes someone's routine.
      if (next.exercises.length === 0) return

      save.mutate({ draft: next, id: routineId }, { onSuccess: () => setSaved('updated') })
    },

    // No id, so the function writes a new routine and the original is left alone.
    saveAsNew: (name: string) => {
      if (!draft) return

      const next = syncDraft(draft, performed)
      if (next.exercises.length === 0) return

      save.mutate(
        { draft: { ...next, name } },
        {
          onSuccess: (id) => {
            setSaved('created')
            onCreated?.({ id, name })
          },
        },
      )
    },
  }
}
