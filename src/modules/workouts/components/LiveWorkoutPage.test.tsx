import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import type { WorkoutDetail } from '../api/types'
import { workoutsMessages } from '../i18n'

const fetchActiveWorkout = vi.fn()
const updateWorkoutSet = vi.fn()
const setWorkoutStatus = vi.fn()
const deleteWorkoutExercise = vi.fn()
const addWorkoutExercise = vi.fn()

vi.mock('../api/actions/fetchActiveWorkout', () => ({
  fetchActiveWorkout: () => fetchActiveWorkout(),
}))
vi.mock('../api/actions/updateWorkoutSet', () => ({
  updateWorkoutSet: (...args: unknown[]) => updateWorkoutSet(...args),
}))
vi.mock('../api/actions/fetchLastPerformance', () => ({
  fetchLastPerformance: () => Promise.resolve({}),
}))
vi.mock('../api/actions/setWorkoutStatus', () => ({
  setWorkoutStatus: (...args: unknown[]) => setWorkoutStatus(...args),
}))
vi.mock('../api/actions/deleteWorkoutExercise', () => ({
  deleteWorkoutExercise: (...args: unknown[]) => deleteWorkoutExercise(...args),
}))
vi.mock('../api/actions/addWorkoutExercise', () => ({
  addWorkoutExercise: (...args: unknown[]) => addWorkoutExercise(...args),
}))
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))

const { LiveWorkoutPage } = await import('./LiveWorkoutPage')

const workout = (completedAt: string | null): WorkoutDetail =>
  ({
    id: 'w1',
    routine_name: 'Push',
    started_at: '2026-08-23T09:50:00Z',
    status: 'active',
    workout_exercises: [
      {
        id: 'e1',
        exercise_id: 'x1',
        exercise_name: 'Bench',
        tracking_format: 'weight_reps',
        position: 1,
        rest_seconds: 90,
        notes: null,
        workout_sets: [
          {
            id: 's1',
            position: 1,
            weight: 60,
            reps: 8,
            seconds: null,
            rpe: null,
            is_warmup: false,
            notes: null,
            completed_at: completedAt,
          },
        ],
      },
    ],
  }) as unknown as WorkoutDetail

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  updateWorkoutSet.mockResolvedValue(undefined)
  setWorkoutStatus.mockResolvedValue(undefined)
  deleteWorkoutExercise.mockResolvedValue(undefined)
  addWorkoutExercise.mockResolvedValue('e9')
})

const renderPage = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <LiveWorkoutPage />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('LiveWorkoutPage rest timer', () => {
  it('shows the rest timer as soon as a set is ticked', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    const tick = await screen.findByRole('button', { name: 'Mark done' })
    expect(screen.queryByRole('timer')).toBeNull()

    await userEvent.click(tick)

    expect(await screen.findByRole('timer')).toBeTruthy()
    expect(screen.getByRole('timer').textContent).toContain('1:30')
  })

  it('keeps the timer when a set is ticked while an earlier edit is still in flight', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    const reps = await screen.findByLabelText('Reps')
    await userEvent.clear(reps)
    await userEvent.type(reps, '10')

    // Blurring commits the reps edit; the tick lands while that write is unresolved.
    let resolveEdit: () => void = () => {}
    updateWorkoutSet.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveEdit = () => resolve()
        }),
    )

    await userEvent.click(screen.getByRole('button', { name: 'Mark done' }))
    expect(await screen.findByRole('timer')).toBeTruthy()

    resolveEdit()
    expect(await screen.findByRole('timer')).toBeTruthy()
  })

  it('drops the timer when the write is rejected, because the set was not logged', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    updateWorkoutSet.mockRejectedValue(new Error('offline'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Mark done' }))

    await vi.waitFor(() => expect(screen.queryByRole('timer')).toBeNull())
  })
})

describe('LiveWorkoutPage header', () => {
  it('shows how long the workout has been running', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2026-08-23T10:12:34Z'))
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    // started_at is 09:50:00, so twenty-two and a half minutes have passed.
    expect(await screen.findByText('22:34')).toBeTruthy()
    vi.useRealTimers()
  })
})

describe('finishing a workout', () => {
  it('lands on the summary, so the workout does not just disappear', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Finish workout' }))

    await vi.waitFor(() => expect(window.location.pathname).toBe('/workouts/w1'))
  })
})

describe('changing the exercises mid-workout', () => {
  it('removes an untouched exercise straight away, since there is nothing to lose', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Remove exercise' }))

    await vi.waitFor(() => expect(deleteWorkoutExercise).toHaveBeenCalled())
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('asks first when sets have been logged against it', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Remove exercise' }))

    expect(await screen.findByRole('alertdialog')).toBeTruthy()
    expect(deleteWorkoutExercise).not.toHaveBeenCalled()
  })

  it('removes it once that is confirmed', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Remove exercise' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Remove' }))

    await vi.waitFor(() => expect(deleteWorkoutExercise).toHaveBeenCalledWith('e1'))
  })

  it('keeps the exercise when the confirmation is dismissed', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Remove exercise' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(deleteWorkoutExercise).not.toHaveBeenCalled()
    expect(screen.getByText('Bench')).toBeTruthy()
  })

  it('adds a picked exercise at the end of what is already there', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    render(
      <I18nextProvider i18n={i18n}>
        <LiveWorkoutPage
          renderPicker={({ onPick }) => (
            <button
              type="button"
              onClick={() =>
                onPick({
                  id: 'x9',
                  name: 'Cable Fly',
                  tracking_format: 'weight_reps',
                  default_rest_seconds: 60,
                })
              }
            >
              pick
            </button>
          )}
        />
      </I18nextProvider>,
      { wrapper: withProviders() },
    )

    await userEvent.click(await screen.findByRole('button', { name: 'pick' }))

    await vi.waitFor(() =>
      expect(addWorkoutExercise.mock.calls[0][0]).toMatchObject({
        workoutId: 'w1',
        position: 2,
      }),
    )
  })
})
