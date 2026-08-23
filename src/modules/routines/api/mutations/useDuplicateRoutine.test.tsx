import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const fetchRoutine = vi.fn()
const saveRoutine = vi.fn()
vi.mock('../actions/fetchRoutine', () => ({
  fetchRoutine: (...args: unknown[]) => fetchRoutine(...args),
}))
vi.mock('../actions/saveRoutine', () => ({
  saveRoutine: (...args: unknown[]) => saveRoutine(...args),
}))

const { useDuplicateRoutine } = await import('./useDuplicateRoutine')

const source = {
  id: 'r1',
  name: 'Push day',
  description: 'chest',
  target_day: 2,
  routine_exercises: [
    {
      id: 're1',
      exercise_id: 'ex1',
      rest_seconds: 90,
      notes: null,
      exercise: { id: 'ex1', name: 'Bench', equipment: 'barbell', tracking_format: 'weight_reps' },
      routine_sets: [
        {
          id: 's1',
          target_reps: 8,
          target_weight: '60.00',
          target_seconds: null,
          is_warmup: false,
        },
      ],
    },
  ],
}

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useDuplicateRoutine(), { wrapper })
}

describe('useDuplicateRoutine', () => {
  beforeEach(() => {
    fetchRoutine.mockReset()
    saveRoutine.mockReset()
    fetchRoutine.mockResolvedValue(source)
    saveRoutine.mockResolvedValue('r2')
  })

  it('saves without an id, so the copy is a new routine rather than an overwrite', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', name: 'Push day (copy)' }))

    await waitFor(() => expect(saveRoutine).toHaveBeenCalled())
    expect(saveRoutine.mock.calls[0][1]).toBeUndefined()
  })

  it('takes the name from the caller, which is where translation lives', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', name: 'Push day (copy)' }))
    await waitFor(() => expect(saveRoutine.mock.calls[0][0].name).toBe('Push day (copy)'))
  })

  it('copies the contents, not just the routine row', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', name: 'copy' }))

    await waitFor(() => expect(saveRoutine).toHaveBeenCalled())
    const draft = saveRoutine.mock.calls[0][0]
    expect(draft.exercises).toHaveLength(1)
    expect(draft.exercises[0].sets[0]).toMatchObject({ target_reps: 8, target_weight: 60 })
  })

  it('returns the new routine id so the caller can navigate to it', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', name: 'copy' }))
    await waitFor(() => expect(result.current.data).toBe('r2'))
  })

  it('reports failure rather than leaving a half-made copy unmentioned', async () => {
    saveRoutine.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', name: 'copy' }))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
