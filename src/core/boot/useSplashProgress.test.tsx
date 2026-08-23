import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setSplashProgress = vi.fn()
vi.mock('./splash', () => ({ setSplashProgress: (n: number) => setSplashProgress(n) }))

const { useSplashProgress } = await import('./useSplashProgress')

function Probe({ fraction }: { fraction: number | null }) {
  useSplashProgress(fraction)
  return null
}

beforeEach(() => setSplashProgress.mockReset())

describe('useSplashProgress', () => {
  it('reports a reached milestone', () => {
    render(<Probe fraction={0.7} />)
    expect(setSplashProgress).toHaveBeenCalledWith(0.7)
  })

  it('reports nothing for a milestone not yet reached', () => {
    render(<Probe fraction={null} />)
    expect(setSplashProgress).not.toHaveBeenCalled()
  })

  it('reports once the milestone arrives', () => {
    const { rerender } = render(<Probe fraction={null} />)
    rerender(<Probe fraction={0.4} />)
    expect(setSplashProgress).toHaveBeenCalledWith(0.4)
  })

  it('does not repeat an unchanged milestone', () => {
    const { rerender } = render(<Probe fraction={0.4} />)
    setSplashProgress.mockClear()
    rerender(<Probe fraction={0.4} />)
    expect(setSplashProgress).not.toHaveBeenCalled()
  })
})
