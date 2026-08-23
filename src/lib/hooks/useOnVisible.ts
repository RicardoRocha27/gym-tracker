import { useCallback, useRef } from 'react'

/**
 * Calls `onVisible` whenever the returned element scrolls into view. Generic on purpose: it
 * knows nothing about what is being loaded, only that something came into view.
 *
 * Returns a callback ref rather than a ref object, so observation begins exactly when the
 * node attaches. An effect reading a ref object only sees nodes that exist by its first run,
 * which silently misses anything mounted in a later commit -- content inside a Radix portal,
 * a section revealed by state, a remount. The symptom is a sentinel that renders and is never
 * observed.
 *
 * The callback is held in a ref so passing an inline arrow does not tear down the observer on
 * every render.
 */
export function useOnVisible<T extends Element = HTMLDivElement>(
  onVisible: () => void,
  { enabled = true, rootMargin = '200px' }: { enabled?: boolean; rootMargin?: string } = {},
) {
  const callback = useRef(onVisible)
  callback.current = onVisible

  const observer = useRef<IntersectionObserver | null>(null)

  return useCallback(
    (node: T | null) => {
      // React calls this with null when the node detaches, and with the node when it attaches,
      // so both directions are handled here rather than in a cleanup.
      observer.current?.disconnect()
      observer.current = null

      if (!node || !enabled || typeof IntersectionObserver === 'undefined') return

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) callback.current()
        },
        { rootMargin },
      )
      observer.current.observe(node)
    },
    [enabled, rootMargin],
  )
}
