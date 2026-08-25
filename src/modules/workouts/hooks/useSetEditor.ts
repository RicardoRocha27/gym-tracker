import { useState } from 'react'
import type { SetPatch } from '../api/actions/updateWorkoutSet'
import type { WorkoutSet } from '../api/types'

type Draft = Pick<WorkoutSet, 'weight' | 'reps' | 'seconds' | 'rest_seconds'>

const draftOf = (set: Draft): Draft => ({
  weight: set.weight === null ? null : Number(set.weight),
  reps: set.reps,
  seconds: set.seconds,
  rest_seconds: set.rest_seconds,
})

/**
 * Holds what is being typed and writes it on blur, not per keystroke. A request per digit
 * would send "6" on the way to "65".
 *
 * There is deliberately no resync from props. Rows are keyed by set id, so a different set is
 * a different component instance that initialises from its own values; and resyncing on value
 * changes would let a refetch landing mid-edit overwrite what is being typed -- which, since
 * the update is optimistic, would usually be overwriting a value with the one just sent.
 */
export function useSetEditor(set: WorkoutSet, commit: (patch: SetPatch) => void) {
  const [draft, setDraft] = useState<Draft>(() => draftOf(set))

  const setField = <K extends keyof Draft>(field: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [field]: value }))

  const savedValue = (field: keyof Draft) =>
    field === 'weight' && set.weight !== null ? Number(set.weight) : set[field]

  /** Writes only when the value moved, so a blur after no edit is silent. */
  const commitField = (field: keyof Draft) => {
    if (draft[field] !== savedValue(field)) commit({ [field]: draft[field] } as SetPatch)
  }

  return { draft, setField, commitField }
}
