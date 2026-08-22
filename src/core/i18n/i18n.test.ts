import { describe, expect, it } from 'vitest'
import { authMessages } from '@/core/auth/i18n'
import { navigationMessages } from '@/core/navigation/i18n'
import { i18n, initI18n, supportedLanguages } from './config'

describe('initI18n', () => {
  it('resolves every supported language, not just the fallback', async () => {
    await initI18n({ auth: authMessages, navigation: navigationMessages })

    expect(i18n.t('auth:continueWithGoogle', { lng: 'en' })).toBe('Continue with Google')
    expect(i18n.t('auth:continueWithGoogle', { lng: 'pt' })).toBe('Continuar com Google')
  })

  it('interpolates', () => {
    expect(i18n.t('auth:signedInAs', { lng: 'en', email: 'a@b.c' })).toBe('Signed in as a@b.c')
  })

  it('keeps namespaces separate, so two concerns may reuse a key', () => {
    expect(i18n.t('navigation:profile', { lng: 'en' })).toBe('Profile')
    expect(i18n.exists('auth:profile')).toBe(false)
  })

  it('translates every key in every language -- a missing one silently falls back', () => {
    for (const [namespace, bundle] of Object.entries({
      auth: authMessages,
      navigation: navigationMessages,
    })) {
      const reference = Object.keys(bundle.en).sort()
      for (const language of supportedLanguages) {
        const keys = Object.keys(bundle[language]).sort()
        expect(keys, `${namespace}/${language}`).toEqual(reference)
      }
    }
  })
})
