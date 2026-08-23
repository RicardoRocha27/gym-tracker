import { act, render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { exercisesMessages } from '../i18n'

const useExercises = vi.fn()
vi.mock('../api/queries/useExercises', () => ({
  useExercises: (...args: unknown[]) => useExercises(...args),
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

function open() {
  render(
    <I18nextProvider i18n={i18n}>
      <ExercisePicker open onOpenChange={() => {}} onPick={() => {}} />
    </I18nextProvider>,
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
