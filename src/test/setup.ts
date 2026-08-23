import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import 'fake-indexeddb/auto'

// Testing Library only registers its own cleanup when vitest runs with globals, which this
// project does not. Without it, one test's DOM is still mounted during the next, and a query
// that should match once finds several.
afterEach(cleanup)
