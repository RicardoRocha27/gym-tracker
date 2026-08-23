import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { Route, Routes } from 'react-router'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import type { WorkoutDetail } from '../api/types'
import { workoutsMessages } from '../i18n'

const fetchWorkout = vi.fn()
vi.mock('../api/actions/fetchWorkout', () => ({
  fetchWorkout: (...args: unknown[]) => fetchWorkout(...args),
}))
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))

const { WorkoutSummaryPage } = await import('./WorkoutSummaryPage')

const workout = (): WorkoutDetail =>
  ({
    id: 'w1',
    routine_name: 'Push',
    started_at: '2026-08-23T10:00:00Z',
    completed_at: '2026-08-23T11:05:30Z',
    status: 'completed',
    workout_exercises: [
      {
        id: 'e1',
        exercise_name: 'Bench',
        workout_sets: [
          {
            id: 's1',
            weight: 60,
            reps: 10,
            is_warmup: false,
            completed_at: '2026-08-23T10:10:00Z',
          },
          { id: 's2', weight: 60, reps: 8, is_warmup: false, completed_at: '2026-08-23T10:20:00Z' },
        ],
      },
      {
        id: 'e2',
        exercise_name: 'Fly',
        workout_sets: [{ id: 's3', weight: 20, reps: 12, is_warmup: false, completed_at: null }],
      },
    ],
  }) as unknown as WorkoutDetail

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  fetchWorkout.mockResolvedValue(workout())
})

const renderPage = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <Routes>
        <Route path="/workouts/:workoutId" element={<WorkoutSummaryPage />} />
      </Routes>
    </I18nextProvider>,
    { wrapper: withProviders(['/workouts/w1']) },
  )

describe('WorkoutSummaryPage', () => {
  it('reads the workout named in the url', async () => {
    renderPage()
    expect(await screen.findByText('Push')).toBeTruthy()
    expect(fetchWorkout).toHaveBeenCalledWith('w1')
  })

  it('shows how long it took, in hours once it ran over one', async () => {
    renderPage()
    expect(await screen.findByText('1:05:30')).toBeTruthy()
  })

  it('shows the volume that was actually lifted', async () => {
    renderPage()
    expect(await screen.findByText('1080 kg')).toBeTruthy()
  })

  it('lists only exercises with a set done, so a skipped one is not credited', async () => {
    renderPage()
    expect(await screen.findByText('Bench')).toBeTruthy()
    expect(screen.queryByText('Fly')).toBeNull()
    expect(screen.getByText('2 sets')).toBeTruthy()
  })

  it('says so when nothing was logged, rather than showing an empty list', async () => {
    const bare = workout()
    bare.workout_exercises = []
    fetchWorkout.mockResolvedValue(bare)
    renderPage()

    expect(await screen.findByText('No sets were logged in this workout.')).toBeTruthy()
  })

  it('explains a workout it cannot read instead of rendering zeroes', async () => {
    fetchWorkout.mockResolvedValue(null)
    renderPage()

    expect(await screen.findByText('Workout not found')).toBeTruthy()
  })
})
