import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const onAuthStateChange = vi.fn()
const unsubscribe = vi.fn()

vi.mock('@/core/api/supabase', () => ({
  supabase: { auth: { onAuthStateChange } },
}))

const { AuthProvider } = await import('./AuthProvider')
const { useAuth } = await import('./hooks/useAuth')

function Probe() {
  const { status } = useAuth()
  return <p>status: {status}</p>
}

/** Fires the callback supabase-js would have been given, inside act so the re-render flushes. */
function emit(session: unknown) {
  const callback = onAuthStateChange.mock.calls[0]?.[0]
  if (!callback) throw new Error('AuthProvider never subscribed to onAuthStateChange')
  act(() => callback('SIGNED_IN', session))
}

describe('AuthProvider', () => {
  beforeEach(() => {
    onAuthStateChange.mockReset()
    onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } })
  })

  it('starts loading, before the restored session is known', () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    expect(screen.getByText('status: loading')).toBeTruthy()
  })

  it('resolves to signedOut when the initial event carries no session', () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    emit(null)
    expect(screen.getByText('status: signedOut')).toBeTruthy()
  })

  it('resolves to signedIn when a session arrives', () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    emit({ user: { id: 'u1', email: 'a@b.c' } })
    expect(screen.getByText('status: signedIn')).toBeTruthy()
  })

  it('unsubscribes on unmount, so a remount does not stack listeners', () => {
    const { unmount } = render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    unmount()
    expect(unsubscribe).toHaveBeenCalled()
  })
})
