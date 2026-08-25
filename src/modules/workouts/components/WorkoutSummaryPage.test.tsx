import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { Route, Routes } from 'react-router'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import type { CurrentRoutine, WorkoutRecord } from '../api/types'
import { workoutsMessages } from '../i18n'

const fetchWorkout = vi.fn()
vi.mock('../api/actions/fetchWorkout', () => ({
  fetchWorkout: (...args: unknown[]) => fetchWorkout(...args),
}))
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))

const setWorkoutRoutine = vi.fn()
vi.mock('../api/actions/setWorkoutRoutine', () => ({
  setWorkoutRoutine: (...args: unknown[]) => setWorkoutRoutine(...args),
}))

const { WorkoutSummaryPage } = await import('./WorkoutSummaryPage')

const workout = (
  routine: CurrentRoutine = {
    id: 'r1',
    name: 'Push',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-08-01T10:00:00Z',
  },
): WorkoutRecord =>
  ({
    id: 'w1',
    routine_name: 'Push',
    routine,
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
  }) as unknown as WorkoutRecord

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  fetchWorkout.mockResolvedValue(workout())
  setWorkoutRoutine.mockResolvedValue(undefined)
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

describe('offering to bring the routine in line', () => {
  const renderWith = (state: unknown) => {
    // The wrapper resets history when it is built, so the state has to be set after that.
    const wrapper = withProviders(['/workouts/w1'])
    window.history.replaceState(state, '', '/workouts/w1')

    return render(
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route
            path="/workouts/:workoutId"
            element={
              <WorkoutSummaryPage
                renderRoutineSync={({ performed }) => (
                  <div data-testid="sync">{performed.map((e) => e.sets.length).join(',')}</div>
                )}
              />
            }
          />
        </Routes>
      </I18nextProvider>,
      { wrapper },
    )
  }

  it('offers on the workout that just finished', async () => {
    renderWith({ usr: { justFinished: true } })
    expect(await screen.findByTestId('sync')).toBeTruthy()
  })

  it('does not offer when looking back at a past workout', async () => {
    renderWith(null)
    await screen.findByText('Push')
    expect(screen.queryByTestId('sync')).toBeNull()
  })

  it('reports every set the session held, not only the ticked ones', async () => {
    // Bench has two sets, one ticked; Fly has one, unticked. Structure is 2 and 1.
    renderWith({ usr: { justFinished: true } })
    expect((await screen.findByTestId('sync')).textContent).toBe('2,1')
  })
})

describe('what became of the routine', () => {
  it('says nothing when the routine is as it was', async () => {
    renderPage()
    await screen.findByText('Push')
    expect(screen.queryByText('Routine changed')).toBeNull()
    expect(screen.queryByText('Routine deleted')).toBeNull()
  })

  it('says so when the routine was deleted', async () => {
    fetchWorkout.mockResolvedValue(workout(null))
    renderPage()

    expect(await screen.findByText('Routine deleted')).toBeTruthy()
  })

  it('says so when the routine was edited after the session', async () => {
    fetchWorkout.mockResolvedValue(
      workout({
        id: 'r1',
        name: 'Push',
        created_at: '2026-07-01T10:00:00Z',
        updated_at: '2026-08-24T10:00:00Z',
      }),
    )
    renderPage()

    expect(await screen.findByText('Routine changed')).toBeTruthy()
  })

  it('still reports what the session recorded, which the routine cannot change', async () => {
    fetchWorkout.mockResolvedValue(workout(null))
    renderPage()

    expect(await screen.findByText('1080 kg')).toBeTruthy()
    expect(screen.getByText('1:05:30')).toBeTruthy()
  })
})

describe('a routine created from this session', () => {
  it('points the workout at it, so history stops naming the plan it left behind', async () => {
    const wrapper = withProviders(['/workouts/w1'])
    window.history.replaceState({ usr: { justFinished: true } }, '', '/workouts/w1')

    render(
      <I18nextProvider i18n={i18n}>
        <Routes>
          <Route
            path="/workouts/:workoutId"
            element={
              <WorkoutSummaryPage
                renderRoutineSync={({ onRoutineCreated }) => (
                  <button
                    type="button"
                    onClick={() => onRoutineCreated({ id: 'r2', name: 'Push B' })}
                  >
                    created
                  </button>
                )}
              />
            }
          />
        </Routes>
      </I18nextProvider>,
      { wrapper },
    )

    await userEvent.click(await screen.findByRole('button', { name: 'created' }))

    await vi.waitFor(() =>
      expect(setWorkoutRoutine).toHaveBeenCalledWith('w1', { id: 'r2', name: 'Push B' }),
    )
  })
})
