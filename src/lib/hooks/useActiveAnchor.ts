import { useEffect, useState } from 'react'

/**
 * Reports which of the given element ids is the last one to have scrolled past `offset`
 * from the top of the viewport -- a scroll spy.
 *
 * Measured on scroll rather than with IntersectionObserver: the question is "which heading
 * is currently at the top", and rects answer that directly, where intersection would need
 * a carefully tuned rootMargin to say the same thing. Reads are batched into a frame so a
 * fast scroll measures once per paint.
 */
export function useActiveAnchor(ids: string[], offset = 120) {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')

  useEffect(() => {
    const anchors = key ? key.split('|') : []
    if (anchors.length === 0) {
      setActive(null)
      return
    }

    // `scheduled` is set before requestAnimationFrame is called, not after it returns:
    // assigning the frame id afterwards leaves it set if the callback runs synchronously,
    // and every later scroll is then skipped as already-scheduled.
    let scheduled = false
    let frame = 0

    const measure = () => {
      scheduled = false
      let current: string | null = null
      for (const id of anchors) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= offset) current = id
      }
      setActive(current)
    }

    const onScroll = () => {
      if (scheduled) return
      scheduled = true
      frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [key, offset])

  return active
}
