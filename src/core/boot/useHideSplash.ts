import { useEffect } from 'react'
import { hideSplash } from './splash'

/**
 * Dismisses the boot splash once the calling screen has something to show. Pass the
 * condition rather than calling on mount, so the splash covers the screen's own first fetch
 * instead of being replaced by a second spinner.
 */
export function useHideSplash(ready: boolean) {
  useEffect(() => {
    if (ready) hideSplash()
  }, [ready])
}
