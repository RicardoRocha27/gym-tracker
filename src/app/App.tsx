import { QueryClientProvider } from '@tanstack/react-query'
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8'
import { I18nextProvider } from 'react-i18next'
import { RouterProvider } from 'react-router'
import { queryClient } from '@/core/api/query-client'
import { AuthProvider } from '@/core/auth/AuthProvider'
import { i18n } from '@/core/i18n/config'
import './i18n'
import { router } from './routes'

export function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          {/* Inside the router: nuqs reads and writes through react-router's navigation. */}
          <NuqsAdapter>
            <RouterProvider router={router} />
          </NuqsAdapter>
        </AuthProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
