import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const signInWithOAuth = vi.fn()
vi.mock('@/core/api/supabase', () => ({
  supabase: { auth: { signInWithOAuth } },
}))

const { useGoogleSignIn } = await import('./useGoogleSignIn')

describe('useGoogleSignIn', () => {
  beforeEach(() => signInWithOAuth.mockReset())

  it('stays pending on success, because the browser is leaving for Google', async () => {
    signInWithOAuth.mockResolvedValue({ error: null })
    const { result } = renderHook(() => useGoogleSignIn())

    await act(() => result.current.signIn())

    expect(result.current.pending).toBe(true)
    expect(result.current.error).toBeNull()
  })

  it('surfaces the failure and lets the user retry', async () => {
    signInWithOAuth.mockResolvedValue({ error: new Error('network down') })
    const { result } = renderHook(() => useGoogleSignIn())

    await act(() => result.current.signIn())

    expect(result.current.error?.message).toBe('network down')
    expect(result.current.pending).toBe(false)
  })

  it('clears a previous error when retried', async () => {
    signInWithOAuth.mockResolvedValueOnce({ error: new Error('network down') })
    const { result } = renderHook(() => useGoogleSignIn())
    await act(() => result.current.signIn())
    expect(result.current.error).not.toBeNull()

    signInWithOAuth.mockResolvedValueOnce({ error: null })
    await act(() => result.current.signIn())
    expect(result.current.error).toBeNull()
  })
})
