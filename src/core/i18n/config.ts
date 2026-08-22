import i18next, { type ResourceKey, type ResourceLanguage } from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

export const supportedLanguages = ['en', 'pt'] as const
export type Language = (typeof supportedLanguages)[number]

export const i18n = i18next.createInstance()

/**
 * Namespaces are inverted in rather than imported: core/ may not import a slice, so
 * core/i18n must never hold the list of them. Each concern owns its own messages and
 * app/ -- the only layer allowed to know every feature -- hands them over here.
 */
export type NamespaceBundles = Record<string, Partial<Record<Language, ResourceKey>>>

export function initI18n(bundles: NamespaceBundles) {
  const resources: Record<string, ResourceLanguage> = {}
  for (const language of supportedLanguages) {
    const byNamespace: ResourceLanguage = {}
    for (const [namespace, byLanguage] of Object.entries(bundles)) {
      const messages = byLanguage[language]
      // A namespace that has not been translated yet simply falls back to English.
      if (messages) byNamespace[namespace] = messages
    }
    resources[language] = byNamespace
  }

  return i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      supportedLngs: supportedLanguages,
      fallbackLng: 'en',
      // Non-namespaced lookups are a bug here: every string belongs to a concern.
      defaultNS: false,
      interpolation: { escapeValue: false },
      detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
    })
}
