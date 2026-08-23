import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const navigate = vi.fn()
vi.mock('react-router', () => ({ useNavigate: () => navigate }))

const { useGoBack } = await import('./useGoBack')

function setHistoryIndex(idx: number | null) {
  Object.defineProperty(window, 'history', {
    configurable: true,
    value: { state: idx === null ? null : { idx } },
  })
}

describe('useGoBack', () => {
  beforeEach(() => navigate.mockReset())

  it('goes back when there is somewhere to go back to', () => {
    setHistoryIndex(2)
    renderHook(() => useGoBack('/exercises')).result.current()
    expect(navigate).toHaveBeenCalledWith(-1)
  })

  it('falls back when this entry is the first, as on a shared link or a refresh', () => {
    setHistoryIndex(0)
    renderHook(() => useGoBack('/exercises')).result.current()
    expect(navigate).toHaveBeenCalledWith('/exercises', { replace: true })
  })

  it('falls back when history carries no index at all', () => {
    setHistoryIndex(null)
    renderHook(() => useGoBack('/routines')).result.current()
    expect(navigate).toHaveBeenCalledWith('/routines', { replace: true })
  })

  it('replaces rather than pushes the fallback, so back does not return to a dead end', () => {
    setHistoryIndex(0)
    renderHook(() => useGoBack('/exercises')).result.current()
    expect(navigate.mock.calls[0][1]).toEqual({ replace: true })
  })
})
