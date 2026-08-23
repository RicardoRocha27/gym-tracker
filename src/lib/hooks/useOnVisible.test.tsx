import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useOnVisible } from './useOnVisible'

// jsdom has no IntersectionObserver; this stub lets the test drive intersection directly.
let trigger: (entries: { isIntersecting: boolean }[]) => void = () => {}
const observe = vi.fn()
const disconnect = vi.fn()

beforeEach(() => {
  observe.mockReset()
  disconnect.mockReset()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        trigger = callback
      }
      observe = observe
      disconnect = disconnect
    },
  )
})

function Probe({ onVisible, enabled = true }: { onVisible: () => void; enabled?: boolean }) {
  const ref = useOnVisible<HTMLDivElement>(onVisible, { enabled })
  return <div ref={ref} data-testid="sentinel" />
}

/** Mounts the sentinel a commit later, the way a portal or a revealed section does. */
function LateProbe({ onVisible }: { onVisible: () => void }) {
  const ref = useOnVisible<HTMLDivElement>(onVisible)
  const [mounted, setMounted] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setMounted(true)}>
        mount
      </button>
      {mounted && <div ref={ref} />}
    </>
  )
}

describe('useOnVisible', () => {
  it('calls back when the element comes into view', () => {
    const onVisible = vi.fn()
    render(<Probe onVisible={onVisible} />)
    trigger([{ isIntersecting: true }])
    expect(onVisible).toHaveBeenCalledOnce()
  })

  it('stays quiet while the element is out of view', () => {
    const onVisible = vi.fn()
    render(<Probe onVisible={onVisible} />)
    trigger([{ isIntersecting: false }])
    expect(onVisible).not.toHaveBeenCalled()
  })

  it('observes nothing when disabled, so a finished list stops asking', () => {
    render(<Probe onVisible={vi.fn()} enabled={false} />)
    expect(observe).not.toHaveBeenCalled()
  })

  it('observes an element that only appears in a later commit', () => {
    const onVisible = vi.fn()
    const { getByRole } = render(<LateProbe onVisible={onVisible} />)
    expect(observe).not.toHaveBeenCalled()

    act(() => getByRole('button').click())

    expect(observe).toHaveBeenCalledOnce()
    trigger([{ isIntersecting: true }])
    expect(onVisible).toHaveBeenCalledOnce()
  })

  it('disconnects when the element detaches', () => {
    const { unmount } = render(<Probe onVisible={vi.fn()} />)
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('uses the latest callback without rebuilding the observer', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(<Probe onVisible={first} />)
    const observersBefore = observe.mock.calls.length

    rerender(<Probe onVisible={second} />)
    trigger([{ isIntersecting: true }])

    expect(second).toHaveBeenCalledOnce()
    expect(first).not.toHaveBeenCalled()
    expect(observe.mock.calls.length).toBe(observersBefore)
  })
})
