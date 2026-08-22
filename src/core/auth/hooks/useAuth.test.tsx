import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthState } from '../AuthProvider'
import { useAuth } from './useAuth'

function Probe() {
  const { status } = useAuth()
  return <p>status: {status}</p>
}

function renderWith(state: AuthState) {
  return render(
    <AuthContext value={state}>
      <Probe />
    </AuthContext>,
  )
}

describe('useAuth', () => {
  it('hands back whatever the provider is holding', () => {
    renderWith({ status: 'signedOut', session: null })
    expect(screen.getByText('status: signedOut')).toBeTruthy()
  })

  it('refuses to guess when there is no provider above it', () => {
    // React logs the thrown render; the assertion is the throw itself.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow(/AuthProvider/)
    vi.restoreAllMocks()
  })
})
