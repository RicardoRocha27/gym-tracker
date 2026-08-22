import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { letterAnchorId, useLetterJump } from './useLetterJump'

const scrollIntoView = vi.fn()

function anchor(initial: string) {
  const element = document.createElement('h2')
  element.id = letterAnchorId(initial)
  element.scrollIntoView = scrollIntoView
  document.body.append(element)
}

afterEach(() => {
  document.body.innerHTML = ''
  scrollIntoView.mockReset()
  vi.unstubAllGlobals()
})

describe('useLetterJump', () => {
  it('reveals the whole list before scrolling, since a far heading may not be rendered', () => {
    const revealAll = vi.fn()
    anchor('S')
    const { result } = renderHook(() => useLetterJump(revealAll, ['A', 'S']))

    act(() => result.current('S'))

    expect(revealAll).toHaveBeenCalledOnce()
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })

  it('lands on the next letter that exists -- the catalogue has no X', () => {
    anchor('Y')
    const { result } = renderHook(() => useLetterJump(() => {}, ['A', 'W', 'Y']))

    act(() => result.current('X'))

    expect(scrollIntoView).toHaveBeenCalledOnce()
    expect(document.getElementById(letterAnchorId('Y'))).not.toBeNull()
  })

  it('does nothing when no letter at or after the tap exists', () => {
    const revealAll = vi.fn()
    const { result } = renderHook(() => useLetterJump(revealAll, ['A', 'B']))

    act(() => result.current('Z'))

    expect(revealAll).not.toHaveBeenCalled()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('scrolls to the top for the # target rather than looking for a heading', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    const revealAll = vi.fn()
    const { result } = renderHook(() => useLetterJump(revealAll, ['A']))

    act(() => result.current(null))

    expect(scrollTo).toHaveBeenCalled()
    expect(revealAll).not.toHaveBeenCalled()
  })

  it('does not scroll again on later renders', () => {
    anchor('B')
    const { result, rerender } = renderHook(() => useLetterJump(() => {}, ['B']))

    act(() => result.current('B'))
    expect(scrollIntoView).toHaveBeenCalledOnce()

    rerender()
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })
})
