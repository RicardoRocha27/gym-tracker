import { QueryClient } from '@tanstack/react-query'

// A cache, never the durable store -- IndexedDB holds anything that must survive a
// refresh. Retries stay conservative because writes go through the sync outbox, which
// owns its own retry policy.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})
