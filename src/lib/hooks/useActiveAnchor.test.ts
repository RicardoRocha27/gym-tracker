import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useActiveAnchor } from './useActiveAnchor'

// jsdom lays nothing out, so each anchor is given the top it should report.
function anchor(id: string, top: number) {
  const element = document.createElement('div')
  element.id = id
  element.getBoundingClientRect = () => ({ top }) as DOMRect
  document.body.append(element)
}

function scroll() {
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

// The hook batches reads into a frame; running it synchronously lets the test assert right
// after dispatching a scroll. Re-stubbed per test, since afterEach unstubs.
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
    fn(0)
    return 1
  })
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('useActiveAnchor', () => {
  it('reports the last anchor that has scrolled past the offset', () => {
    anchor('a', -300)
    anchor('b', 40)
    anchor('c', 900)

    const { result } = renderHook(() => useActiveAnchor(['a', 'b', 'c']))
    scroll()

    expect(result.current).toBe('b')
  })

  it('reports nothing while every anchor is still below the offset', () => {
    anchor('a', 800)
    const { result } = renderHook(() => useActiveAnchor(['a']))
    scroll()
    expect(result.current).toBeNull()
  })

  it('follows the scroll as anchors move up', () => {
    let top = 600
    const element = document.createElement('div')
    element.id = 'a'
    element.getBoundingClientRect = () => ({ top }) as DOMRect
    document.body.append(element)

    const { result } = renderHook(() => useActiveAnchor(['a']))
    scroll()
    expect(result.current).toBeNull()

    top = -10
    scroll()
    expect(result.current).toBe('a')
  })

  it('reports nothing when there are no anchors', () => {
    const { result } = renderHook(() => useActiveAnchor([]))
    expect(result.current).toBeNull()
  })

  it('ignores ids with no element, so a not-yet-rendered section does not win', () => {
    anchor('a', -10)
    const { result } = renderHook(() => useActiveAnchor(['a', 'missing']))
    scroll()
    expect(result.current).toBe('a')
  })
})
