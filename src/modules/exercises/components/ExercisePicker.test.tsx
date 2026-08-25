import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import { exercisesMessages } from '../i18n'

const useExercises = vi.fn()
vi.mock('../api/queries/useExercises', () => ({
  useExercises: (...args: unknown[]) => useExercises(...args),
}))

const saveCustomExercise = vi.fn()
vi.mock('../api/actions/saveCustomExercise', () => ({
  saveCustomExercise: (...args: unknown[]) => saveCustomExercise(...args),
}))

// jsdom has no IntersectionObserver; this stub lets the test drive intersection.
let trigger: (entries: { isIntersecting: boolean }[]) => void = () => {}
const observe = vi.fn()

const { ExercisePicker } = await import('./ExercisePicker')

beforeAll(() => initI18n({ exercises: exercisesMessages }))

beforeEach(() => {
  observe.mockReset()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        trigger = callback
      }
      observe = observe
      disconnect = vi.fn()
    },
  )
  useExercises.mockReturnValue({
    exercises: Array.from({ length: 100 }, (_, i) => ({
      id: `e${i}`,
      name: `Exercise ${i}`,
      equipment: 'barbell',
      primary_muscles: ['chest'],
      images: [`Exercise_${i}/0.jpg`],
      tracking_format: 'weight_reps',
      default_rest_seconds: 90,
    })),
    isPending: false,
  })
})

const rows = () =>
  screen.getAllByRole('button').filter((b) => b.textContent?.startsWith('Exercise'))

function open(handlers: { onPick?: (exercise: unknown) => void } = {}) {
  render(
    <I18nextProvider i18n={i18n}>
      <ExercisePicker open onOpenChange={() => {}} onPick={handlers.onPick ?? (() => {})} />
    </I18nextProvider>,
    // The picker saves as well as reads now, so it needs a query client.
    { wrapper: withProviders() },
  )
}

describe('ExercisePicker', () => {
  it('shows a first page rather than the whole library', () => {
    open()
    expect(rows()).toHaveLength(20)
  })

  it('shows a thumbnail per row, since a name alone is hard to match against a machine', () => {
    open()
    expect(screen.getAllByRole('presentation', { hidden: true }).length).toBeGreaterThan(0)
  })

  it('reveals more when the sentinel comes into view', () => {
    open()
    act(() => trigger([{ isIntersecting: true }]))
    expect(rows()).toHaveLength(40)
  })

  it('keeps revealing on repeated scrolls', () => {
    open()
    act(() => trigger([{ isIntersecting: true }]))
    act(() => trigger([{ isIntersecting: true }]))
    expect(rows()).toHaveLength(60)
  })
})

describe('creating an exercise from the picker', () => {
  beforeEach(() => {
    saveCustomExercise.mockReset()
    saveCustomExercise.mockResolvedValue({
      id: 'new-1',
      name: 'Reverse Hyper',
      category: 'strength',
      equipment: 'machine',
      primary_muscles: ['glutes'],
      images: [],
      tracking_format: 'weight_reps',
      level: 'beginner',
      owner_id: 'me',
      default_rest_seconds: 90,
    })
  })

  it('offers to create even when the search matched something', async () => {
    open()
    // The list having matches does not mean it has the right one.
    expect(rows().length).toBeGreaterThan(0)
    expect(screen.getByText('Create a new exercise')).toBeTruthy()
  })

  it('offers to create what was searched for, by name', async () => {
    open()
    await userEvent.type(screen.getByLabelText('Search your library'), 'Reverse Hyper')

    expect(screen.getByText('Create “Reverse Hyper”')).toBeTruthy()
  })

  it('carries the typed name into the form rather than asking for it twice', async () => {
    open()
    await userEvent.type(screen.getByLabelText('Search your library'), 'Reverse Hyper')
    await userEvent.click(screen.getByText('Create “Reverse Hyper”'))

    expect((await screen.findByLabelText('Name')).getAttribute('value')).toBe('Reverse Hyper')
  })

  it('picks the exercise it just created, so nobody has to find it again', async () => {
    const onPick = vi.fn()
    open({ onPick })

    await userEvent.type(screen.getByLabelText('Search your library'), 'Reverse Hyper')
    await userEvent.click(screen.getByText('Create “Reverse Hyper”'))

    // At least one muscle is required, so the form is completed as a reader would complete it.
    const muscles = await screen.findAllByRole('button', { pressed: false })
    await userEvent.click(muscles[0])
    await userEvent.click(screen.getByRole('button', { name: 'Save exercise' }))

    await vi.waitFor(() =>
      expect(onPick).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'new-1', name: 'Reverse Hyper', is_favourite: false }),
      ),
    )
  })

  it('goes back to the search without creating anything', async () => {
    open()
    await userEvent.click(screen.getByText('Create a new exercise'))
    await userEvent.click(await screen.findByRole('button', { name: 'Back to search' }))

    expect(screen.getByLabelText('Search your library')).toBeTruthy()
    expect(saveCustomExercise).not.toHaveBeenCalled()
  })
})
