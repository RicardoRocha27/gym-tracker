import { useEffect, useRef } from 'react'

/**
 * Calls `onVisible` whenever the returned element scrolls into view. Generic on purpose:
 * it knows nothing about what is being loaded, only that something came into view.
 *
 * The callback is held in a ref so passing an inline arrow does not tear down and rebuild
 * the observer on every render.
 */
export function useOnVisible<T extends HTMLElement = HTMLDivElement>(
  onVisible: () => void,
  { enabled = true, rootMargin = '200px' }: { enabled?: boolean; rootMargin?: string } = {},
) {
  const ref = useRef<T>(null)
  const callback = useRef(onVisible)
  callback.current = onVisible

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callback.current()
      },
      { rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, rootMargin])

  return ref
}
