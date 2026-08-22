import { useTranslation } from 'react-i18next'
import { Navigate, Outlet } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { paths } from '@/core/navigation/routes'
import { useAuth } from '../hooks/useAuth'

export function RequireAuth() {
  const { t } = useTranslation('auth')
  const { status } = useAuth()

  // The one place the brief allows a spinner: content genuinely cannot be shown yet.
  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  return status === 'signedIn' ? <Outlet /> : <Navigate to={paths.signIn} replace />
}
