import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withProviders } from '@/test/providers'
import { useShowArchived } from './useShowArchived'

const render = (url = '/routines') =>
  renderHook(() => useShowArchived(), { wrapper: withProviders([url]) })

/** nuqs flushes URL writes asynchronously, so a synchronous act leaves the queue undrained. */
const change = (run: () => void) => act(async () => void run())

describe('useShowArchived', () => {
  it('is off by default, so archived routines stay out of the way', () => {
    expect(render().result.current.showArchived).toBe(false)
  })

  it('reads the flag out of the URL', () => {
    expect(render('/routines?archived=true').result.current.showArchived).toBe(true)
  })

  it('turns on', async () => {
    const { result } = render()
    await change(() => result.current.toggle())
    expect(result.current.showArchived).toBe(true)
  })

  it('turns off again', async () => {
    const { result } = render('/routines?archived=true')
    await change(() => result.current.toggle())
    expect(result.current.showArchived).toBe(false)
  })
})
