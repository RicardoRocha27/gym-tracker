import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import 'fake-indexeddb/auto'

// Testing Library only registers its own cleanup when vitest runs with globals, which this
// project does not. Without it, one test's DOM is still mounted during the next, and a query
// that should match once finds several.
afterEach(cleanup)

// jsdom implements no matchMedia, so anything reaching for useIsMobile throws. Defaults to
// "does not match", i.e. the wide layout; a test that cares stubs it itself.
beforeEach(() => {
  if (!window.matchMedia) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }))
  }
})
