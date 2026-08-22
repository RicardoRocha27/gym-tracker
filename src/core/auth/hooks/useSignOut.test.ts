import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const signOutFn = vi.fn()
vi.mock('@/core/api/supabase', () => ({
  supabase: { auth: { signOut: signOutFn } },
}))

const { useSignOut } = await import('./useSignOut')

describe('useSignOut', () => {
  beforeEach(() => signOutFn.mockReset())

  it('signs out and stops being pending', async () => {
    signOutFn.mockResolvedValue({ error: null })
    const { result } = renderHook(() => useSignOut())

    await act(() => result.current.signOut())

    expect(signOutFn).toHaveBeenCalledOnce()
    expect(result.current.pending).toBe(false)
  })

  it('stops being pending even when signing out fails, so the button is not stuck', async () => {
    signOutFn.mockResolvedValue({ error: new Error('offline') })
    const { result } = renderHook(() => useSignOut())

    await act(() => result.current.signOut().catch(() => {}))

    expect(result.current.pending).toBe(false)
  })
})
