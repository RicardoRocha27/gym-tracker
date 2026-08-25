import { render, screen, within } from '@testing-library/react'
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
const reorderWorkoutExercises = vi.fn()
const substituteWorkoutExercise = vi.fn()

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
vi.mock('../api/actions/reorderWorkoutExercises', () => ({
  reorderWorkoutExercises: (...args: unknown[]) => reorderWorkoutExercises(...args),
}))
vi.mock('../api/actions/substituteWorkoutExercise', () => ({
  substituteWorkoutExercise: (...args: unknown[]) => substituteWorkoutExercise(...args),
}))
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))

const { LiveWorkoutPage } = await import('./LiveWorkoutPage')

const pair = (): WorkoutDetail =>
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
        workout_sets: [
          {
            id: 's1',
            position: 1,
            reps: 8,
            is_warmup: false,
            completed_at: null,
            rest_seconds: 90,
          },
        ],
      },
      {
        id: 'e2',
        exercise_id: 'x2',
        exercise_name: 'Row',
        tracking_format: 'weight_reps',
        position: 2,
        workout_sets: [
          {
            id: 's2',
            position: 1,
            reps: 8,
            is_warmup: false,
            completed_at: null,
            rest_seconds: 90,
          },
        ],
      },
    ],
  }) as unknown as WorkoutDetail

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
            rest_seconds: 90,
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
  reorderWorkoutExercises.mockResolvedValue(undefined)
  substituteWorkoutExercise.mockResolvedValue(undefined)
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

describe('discarding a workout', () => {
  // The page button and the dialog's action both read "Discard", so the confirmation is
  // scoped to the dialog rather than matched by name alone.
  const discard = async () => {
    await userEvent.click(screen.getAllByRole('button', { name: 'Discard' })[0])
    const dialog = await screen.findByRole('alertdialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Discard' }))
  }

  it('goes back to the routines, not to a summary of what was thrown away', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()
    await screen.findByText('Bench')

    await discard()

    await vi.waitFor(() => expect(window.location.pathname).toBe('/routines'))
  })

  it('marks it abandoned, so nothing counts it as finished', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()
    await screen.findByText('Bench')

    await discard()

    await vi.waitFor(() => expect(setWorkoutStatus.mock.calls[0]).toEqual(['w1', 'abandoned']))
  })
})

describe('finishing with sets left', () => {
  it('asks before finishing when a set is still unticked', async () => {
    // The fixture's one set is not done.
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Finish workout' }))

    expect(await screen.findByRole('alertdialog')).toBeTruthy()
    expect(screen.getByText(/1 set is not ticked/)).toBeTruthy()
    expect(setWorkoutStatus).not.toHaveBeenCalled()
  })

  it('finishes once that is confirmed', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Finish workout' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Finish anyway' }))

    await vi.waitFor(() => expect(setWorkoutStatus.mock.calls[0]).toEqual(['w1', 'completed']))
  })

  it('goes nowhere when the question is declined', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Finish workout' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(setWorkoutStatus).not.toHaveBeenCalled()
    expect(window.location.pathname).not.toBe('/workouts/w1')
  })

  it('does not ask when every set is done, so a finished workout is one tap', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: 'Finish workout' }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
    await vi.waitFor(() => expect(setWorkoutStatus).toHaveBeenCalled())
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

describe('reordering the exercises', () => {
  const names = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

  it('moves an exercise up as soon as it is tapped', async () => {
    fetchActiveWorkout.mockResolvedValue(pair())
    renderPage()
    expect(await screen.findByText('Bench')).toBeTruthy()
    expect(names()).toEqual(['Bench', 'Row'])

    await userEvent.click(screen.getAllByRole('button', { name: 'Move up' })[1])

    expect(names()).toEqual(['Row', 'Bench'])
  })

  it('writes only the two positions that changed', async () => {
    fetchActiveWorkout.mockResolvedValue(pair())
    renderPage()
    await screen.findByText('Bench')

    await userEvent.click(screen.getAllByRole('button', { name: 'Move down' })[0])

    await vi.waitFor(() =>
      expect(reorderWorkoutExercises.mock.calls[0][0]).toEqual([
        { id: 'e1', position: 2 },
        { id: 'e2', position: 1 },
      ]),
    )
  })

  it('cannot move the first one up or the last one down', async () => {
    fetchActiveWorkout.mockResolvedValue(pair())
    renderPage()
    await screen.findByText('Bench')

    expect(screen.getAllByRole('button', { name: 'Move up' })[0].hasAttribute('disabled')).toBe(
      true,
    )
    expect(screen.getAllByRole('button', { name: 'Move down' })[1].hasAttribute('disabled')).toBe(
      true,
    )
  })

  it('puts the order back when the write is refused', async () => {
    reorderWorkoutExercises.mockRejectedValue(new Error('offline'))
    fetchActiveWorkout.mockResolvedValue(pair())
    renderPage()
    await screen.findByText('Bench')

    await userEvent.click(screen.getAllByRole('button', { name: 'Move up' })[1])

    await vi.waitFor(() => expect(names()).toEqual(['Bench', 'Row']))
  })
})

describe('finishing after an edit', () => {
  it('does not finish while a set is still being written', async () => {
    let resolveEdit: () => void = () => {}
    updateWorkoutSet.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveEdit = () => resolve()
        }),
    )
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    // The last number typed before reaching for Finish.
    const reps = await screen.findByLabelText('Reps')
    await userEvent.clear(reps)
    await userEvent.type(reps, '12')
    await userEvent.tab()

    const finish = screen.getByRole('button', { name: 'Finishing…' })
    expect(finish.hasAttribute('disabled')).toBe(true)

    resolveEdit()

    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Finish workout' }).hasAttribute('disabled')).toBe(
        false,
      ),
    )
  })

  it('writes the typed reps before the workout is read back', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    const reps = await screen.findByLabelText('Reps')
    await userEvent.clear(reps)
    await userEvent.type(reps, '12')
    await userEvent.tab()

    await userEvent.click(screen.getByRole('button', { name: 'Finish workout' }))
    // The set was never ticked, so finishing asks first.
    await userEvent.click(await screen.findByRole('button', { name: 'Finish anyway' }))

    expect(updateWorkoutSet).toHaveBeenCalledWith('s1', { reps: 12 })
    await vi.waitFor(() => expect(setWorkoutStatus).toHaveBeenCalled())
  })
})

describe('swapping an exercise', () => {
  const renderWithPicker = () =>
    render(
      <I18nextProvider i18n={i18n}>
        <LiveWorkoutPage
          renderSubstitutePicker={({ open, onPick }) =>
            open ? (
              <button
                type="button"
                onClick={() =>
                  onPick({
                    id: 'x9',
                    name: 'Dumbbell Press',
                    tracking_format: 'weight_reps',
                    default_rest_seconds: 75,
                  })
                }
              >
                pick a replacement
              </button>
            ) : null
          }
        />
      </I18nextProvider>,
      { wrapper: withProviders() },
    )

  it('swaps a planned exercise for the one picked', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderWithPicker()

    await userEvent.click(await screen.findByRole('button', { name: 'Swap' }))
    await userEvent.click(await screen.findByRole('button', { name: 'pick a replacement' }))

    await vi.waitFor(() =>
      expect(substituteWorkoutExercise.mock.calls[0][0]).toMatchObject({
        workoutExerciseId: 'e1',
        exercise: { id: 'x9', name: 'Dumbbell Press' },
      }),
    )
  })

  it('opens no picker for an exercise with logged sets, and says why', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderWithPicker()

    await userEvent.click(await screen.findByRole('button', { name: 'Swap' }))

    expect(await screen.findByRole('alertdialog')).toBeTruthy()
    expect(screen.getByText(/record of what you did/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'pick a replacement' })).toBeNull()
  })

  it('writes nothing when the explanation is dismissed', async () => {
    fetchActiveWorkout.mockResolvedValue(workout('2026-08-23T10:00:00Z'))
    renderWithPicker()

    await userEvent.click(await screen.findByRole('button', { name: 'Swap' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Got it' }))

    expect(substituteWorkoutExercise).not.toHaveBeenCalled()
  })
})

describe('the rest on a set', () => {
  it('is shown, which it was not before', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    expect(await screen.findByLabelText('Rest')).toBeTruthy()
    expect((screen.getByLabelText('Rest') as HTMLInputElement).value).toBe('90')
  })

  it('is written when the field is left', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    const field = await screen.findByLabelText('Rest')
    await userEvent.clear(field)
    await userEvent.type(field, '150')
    await userEvent.tab()

    await vi.waitFor(() =>
      expect(updateWorkoutSet).toHaveBeenCalledWith('s1', { rest_seconds: 150 }),
    )
  })

  it('is not lost by tapping the tick straight after typing it', async () => {
    fetchActiveWorkout.mockResolvedValue(workout(null))
    renderPage()

    const field = await screen.findByLabelText('Rest')
    await userEvent.clear(field)
    await userEvent.type(field, '150')
    await userEvent.click(screen.getByRole('button', { name: 'Mark done' }))

    expect(updateWorkoutSet).toHaveBeenCalledWith('s1', { rest_seconds: 150 })
  })
})
