import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchExercise = vi.fn()
vi.mock('../actions/fetchExercise', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../actions/fetchExercise')>()),
  fetchExercise: (...args: unknown[]) => fetchExercise(...args),
}))

const { useExercise } = await import('./useExercise')

describe('useExercise', () => {
  beforeEach(() => fetchExercise.mockReset())

  it('fetches the exercise for the given id', async () => {
    fetchExercise.mockResolvedValue({ id: 'a', name: 'Squat' })
    const { result } = renderHook(() => useExercise('a'), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.data).toMatchObject({ name: 'Squat' }))
    expect(fetchExercise).toHaveBeenCalledWith('a')
  })

  it('does not fire without an id, so a bad route does not query for undefined', () => {
    renderHook(() => useExercise(undefined), { wrapper: withProviders() })
    expect(fetchExercise).not.toHaveBeenCalled()
  })
})
