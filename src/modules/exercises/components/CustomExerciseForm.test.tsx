import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { exercisesMessages } from '../i18n'
import { emptyCustomExercise } from '../schemas'
import { CustomExerciseForm } from './CustomExerciseForm'

beforeAll(() => initI18n({ exercises: exercisesMessages }))

/**
 * Validation now lives in the schema and the form library rather than in our own hook, so
 * what is worth testing is the behaviour the user sees: nothing is flagged before submit, an
 * invalid form does not save, and a valid one saves the schema's parsed values.
 */
function setup(initial = emptyCustomExercise) {
  const onSave = vi.fn()
  render(
    <I18nextProvider i18n={i18n}>
      <CustomExerciseForm initial={initial} onSave={onSave} saving={false} saveError={false} />
    </I18nextProvider>,
  )
  return { onSave, user: userEvent.setup() }
}

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Save exercise' }))

describe('CustomExerciseForm', () => {
  it('says nothing while the form is being filled in', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText('Name'), 'a')

    expect(screen.queryByText(/at least 2 characters/i)).toBeNull()
  })

  it('refuses to save an incomplete form and says what is wrong', async () => {
    const { onSave, user } = setup()
    await submit(user)

    await waitFor(() => expect(screen.getByText(/at least 2 characters/i)).toBeTruthy())
    expect(screen.getByText(/at least one muscle/i)).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('clears a field error once that field is fixed, without a second submit', async () => {
    const { user } = setup()
    await submit(user)
    await waitFor(() => expect(screen.getByText(/at least 2 characters/i)).toBeTruthy())

    await user.type(screen.getByLabelText('Name'), 'Landmine press')

    await waitFor(() => expect(screen.queryByText(/at least 2 characters/i)).toBeNull())
    // The untouched field is still flagged.
    expect(screen.getByText(/at least one muscle/i)).toBeTruthy()
  })

  it('saves the schema-parsed values, so the name arrives trimmed', async () => {
    const { onSave, user } = setup({
      ...emptyCustomExercise,
      name: '  Landmine press  ',
      primary_muscles: ['shoulders'],
    })

    await submit(user)

    await waitFor(() => expect(onSave).toHaveBeenCalledOnce())
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: 'Landmine press' }))
  })

  it('toggles a muscle on and off', async () => {
    const { user } = setup()
    const lats = screen.getByRole('button', { name: 'Lats' })

    await user.click(lats)
    expect(lats.getAttribute('aria-pressed')).toBe('true')

    await user.click(lats)
    expect(lats.getAttribute('aria-pressed')).toBe('false')
  })

  it('rejects a rest time the column would not accept', async () => {
    const { onSave, user } = setup({
      ...emptyCustomExercise,
      name: 'Landmine press',
      primary_muscles: ['shoulders'],
    })

    const rest = screen.getByLabelText('Default rest')
    await user.clear(rest)
    await user.type(rest, '5000')
    await submit(user)

    await waitFor(() => expect(screen.getByText(/under 30 minutes/i)).toBeTruthy())
    expect(onSave).not.toHaveBeenCalled()
  })
})
