import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import { routinesMessages } from '../i18n'
import type { PerformedExercise } from '../utils/syncDraft'

const useSyncRoutine = vi.fn()
vi.mock('../hooks/useSyncRoutine', () => ({
  useSyncRoutine: (...args: unknown[]) => useSyncRoutine(...args),
}))

const { SyncRoutineActions } = await import('./SyncRoutineActions')

const performed: PerformedExercise[] = [
  {
    exercise_id: 'a',
    name: 'Bench',
    tracking_format: 'weight_reps',
    sets: [{ rest_seconds: 90 }, { rest_seconds: 90 }, { rest_seconds: 90 }],
  },
]

const state = (overrides: Record<string, unknown> = {}) => ({
  name: 'Push',
  differs: true,
  saved: null,
  pending: false,
  isError: false,
  update: vi.fn(),
  saveAsNew: vi.fn(),
  ...overrides,
})

beforeAll(() => initI18n({ routines: routinesMessages }))

beforeEach(() => vi.clearAllMocks())

const renderActions = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <SyncRoutineActions routineId="r1" performed={performed} />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('SyncRoutineActions', () => {
  it('says nothing when the session followed the routine', () => {
    useSyncRoutine.mockReturnValue(state({ differs: false }))
    renderActions()
    expect(screen.queryByRole('button', { name: 'Update routine' })).toBeNull()
  })

  it('offers both ways to keep the change', () => {
    useSyncRoutine.mockReturnValue(state())
    renderActions()
    expect(screen.getByRole('button', { name: 'Update routine' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Save as new routine' })).toBeTruthy()
  })

  it('updates the routine when that is chosen', async () => {
    const current = state()
    useSyncRoutine.mockReturnValue(current)
    renderActions()

    await userEvent.click(screen.getByRole('button', { name: 'Update routine' }))
    expect(current.update).toHaveBeenCalled()
  })

  it('asks for a name before saving a copy, seeded from the routine', async () => {
    const current = state()
    useSyncRoutine.mockReturnValue(current)
    renderActions()

    await userEvent.click(screen.getByRole('button', { name: 'Save as new routine' }))

    const field = await screen.findByLabelText('Name')
    expect((field as HTMLInputElement).value).toBe('Push (copy)')

    await userEvent.clear(field)
    await userEvent.type(field, 'Push B')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(current.saveAsNew).toHaveBeenCalledWith('Push B')
  })

  it('will not save a copy under a name too short to be one', async () => {
    const current = state()
    useSyncRoutine.mockReturnValue(current)
    renderActions()

    await userEvent.click(screen.getByRole('button', { name: 'Save as new routine' }))
    const field = await screen.findByLabelText('Name')
    await userEvent.clear(field)
    await userEvent.type(field, 'P')

    expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('disabled')).toBe(true)
  })

  it('confirms what happened instead of offering again', () => {
    useSyncRoutine.mockReturnValue(state({ saved: 'updated' }))
    renderActions()

    expect(screen.getByText('Routine updated.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Update routine' })).toBeNull()
  })

  it('says so when the save failed', () => {
    useSyncRoutine.mockReturnValue(state({ isError: true }))
    renderActions()
    expect(screen.getByRole('alert').textContent).toBe('The routine did not save. Try again.')
  })
})
