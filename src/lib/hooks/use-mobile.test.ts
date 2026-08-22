import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useIsMobile } from './use-mobile'

// jsdom has no matchMedia; this stub also lets us fire the change event the hook listens for.
const listeners = new Set<() => void>()

function setWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true })
}

beforeEach(() => {
  listeners.clear()
  vi.stubGlobal('matchMedia', () => ({
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
})

describe('useIsMobile', () => {
  it('is true below the 768px breakpoint', () => {
    setWidth(500)
    expect(renderHook(() => useIsMobile()).result.current).toBe(true)
  })

  it('is false at the breakpoint itself', () => {
    setWidth(768)
    expect(renderHook(() => useIsMobile()).result.current).toBe(false)
  })

  it('follows a viewport change', () => {
    setWidth(1200)
    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)

    setWidth(400)
    act(() => {
      for (const fn of listeners) fn()
    })
    expect(result.current).toBe(true)
  })

  it('stops listening on unmount', () => {
    setWidth(500)
    const { unmount } = renderHook(() => useIsMobile())
    expect(listeners.size).toBe(1)
    unmount()
    expect(listeners.size).toBe(0)
  })
})
