import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const hideSplash = vi.fn()
vi.mock('./splash', () => ({ hideSplash: () => hideSplash() }))

const { useHideSplash } = await import('./useHideSplash')

function Probe({ ready }: { ready: boolean }) {
  useHideSplash(ready)
  return null
}

beforeEach(() => hideSplash.mockReset())
afterEach(() => vi.clearAllMocks())

describe('useHideSplash', () => {
  it('keeps the splash up while the screen is not ready', () => {
    render(<Probe ready={false} />)
    expect(hideSplash).not.toHaveBeenCalled()
  })

  it('dismisses it once the screen is ready', () => {
    render(<Probe ready={true} />)
    expect(hideSplash).toHaveBeenCalled()
  })

  it('dismisses it when readiness arrives later, which is the whole point', () => {
    const { rerender } = render(<Probe ready={false} />)
    expect(hideSplash).not.toHaveBeenCalled()

    rerender(<Probe ready={true} />)
    expect(hideSplash).toHaveBeenCalled()
  })

  it('does not re-dismiss on every later render', () => {
    const { rerender } = render(<Probe ready={true} />)
    hideSplash.mockClear()
    rerender(<Probe ready={true} />)
    expect(hideSplash).not.toHaveBeenCalled()
  })
})
