import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8'
import type { ReactNode } from 'react'
import { BrowserRouter } from 'react-router'

/**
 * BrowserRouter over jsdom's real URL, with the same nuqs adapter production uses.
 *
 * Not MemoryRouter: nuqs reads window.location, which MemoryRouter never touches, so the
 * real adapter would see empty search params forever. Setting the URL up front and letting
 * both nuqs and the router read it gives genuine round trips -- and rewriting it on every
 * call keeps one test's params out of the next.
 *
 * Fresh cache per call, retries off so a rejected query settles immediately.
 */
export function withProviders(initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  window.history.replaceState(null, '', initialEntries[0] ?? '/')

  return function Providers({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <NuqsAdapter>{children}</NuqsAdapter>
        </BrowserRouter>
      </QueryClientProvider>
    )
  }
}
