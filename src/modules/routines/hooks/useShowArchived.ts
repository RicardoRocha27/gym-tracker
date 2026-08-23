import { parseAsBoolean, useQueryState } from 'nuqs'

/**
 * In the URL rather than component state, for the same reasons the exercise filters are: the
 * back button works and the view is a link you can send yourself.
 */
export function useShowArchived() {
  const [showArchived, setShowArchived] = useQueryState(
    'archived',
    parseAsBoolean.withDefault(false).withOptions({ history: 'replace' }),
  )

  return {
    showArchived,
    // null clears the param rather than writing archived=false.
    toggle: () => setShowArchived(showArchived ? null : true),
  }
}
