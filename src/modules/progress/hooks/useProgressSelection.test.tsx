import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const useTrainedExercises = vi.fn()
const useExerciseHistory = vi.fn()
vi.mock('../api/queries/useTrainedExercises', () => ({
  useTrainedExercises: () => useTrainedExercises(),
}))
vi.mock('../api/queries/useExerciseHistory', () => ({
  useExerciseHistory: (...args: unknown[]) => useExerciseHistory(...args),
}))

const { useProgressSelection } = await import('./useProgressSelection')

const exercise = (id: string, name: string, format = 'weight_reps') => ({
  exerciseId: id,
  name,
  trackingFormat: format,
  sessions: 2,
  lastPerformedAt: '2026-08-08T10:00:00Z',
})

const point = (e1rm: number, at: string) => ({
  workoutId: `w-${at}`,
  performedAt: at,
  bestWeight: 60,
  bestE1rm: e1rm,
  bestReps: 10,
  bestSeconds: null,
  volume: 600,
  sets: 3,
})

beforeEach(() => {
  vi.clearAllMocks()
  useTrainedExercises.mockReturnValue({
    exercises: [exercise('x1', 'Bench'), exercise('x2', 'Plank', 'time')],
    isPending: false,
  })
  useExerciseHistory.mockReturnValue({
    points: [point(80, '2026-08-01T10:00:00Z'), point(88, '2026-08-08T10:00:00Z')],
    isPending: false,
  })
})

const render = (url = '/progress') =>
  renderHook(() => useProgressSelection(), { wrapper: withProviders([url]) })

describe('useProgressSelection', () => {
  it('opens on the most recently trained exercise', () => {
    expect(render().result.current.selected?.exerciseId).toBe('x1')
  })

  it('follows the exercise named in the url', () => {
    expect(render('/progress?exercise=x2').result.current.selected?.exerciseId).toBe('x2')
  })

  it('reads the history of whichever exercise is selected', () => {
    render('/progress?exercise=x2')
    expect(useExerciseHistory).toHaveBeenCalledWith('x2')
  })

  it('starts on the measure that suits how the exercise is tracked', () => {
    expect(render().result.current.metric).toBe('e1rm')
    expect(render('/progress?exercise=x2').result.current.metric).toBe('seconds')
  })

  it('ignores a measure in the url that this exercise cannot show', () => {
    // "weight" is carried over from a loaded exercise; a plank has none.
    expect(render('/progress?exercise=x2&measure=weight').result.current.metric).toBe('seconds')
  })

  it('plots the chosen measure across the sessions', () => {
    expect(render().result.current.series.map((p) => p.value)).toEqual([80, 88])
  })

  it('reports the change across the range', () => {
    expect(render().result.current.change).toMatchObject({ from: 80, to: 88, percent: 10 })
  })

  it('drops the measure when the exercise changes, so a stale one cannot carry over', async () => {
    const { result } = render('/progress?exercise=x1&measure=volume')
    expect(result.current.metric).toBe('volume')

    await act(async () => result.current.selectExercise('x2'))

    await waitFor(() => expect(window.location.search).not.toContain('measure'))
  })

  it('has nothing selected when nothing has been trained', () => {
    useTrainedExercises.mockReturnValue({ exercises: [], isPending: false })
    const { result } = render()

    expect(result.current.selected).toBeUndefined()
    expect(result.current.metric).toBeNull()
    expect(result.current.series).toEqual([])
  })
})
