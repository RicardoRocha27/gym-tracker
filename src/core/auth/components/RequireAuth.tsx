import { Navigate, Outlet } from 'react-router'
import { bootProgress } from '@/core/boot/splash'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useSplashProgress } from '@/core/boot/useSplashProgress'
import { paths } from '@/core/navigation/routes'
import { useAuth } from '../hooks/useAuth'

export function RequireAuth() {
  const { status } = useAuth()

  // Signed out means the sign-in screen, which needs no data and is ready immediately. Being
  // signed in hands the decision to the screen that renders, which knows about its own fetch.
  useHideSplash(status === 'signedOut')

  // Knowing whether there is a session is the second milestone; the screen that renders next
  // reports the last one when its data lands.
  useSplashProgress(status === 'loading' ? null : bootProgress.sessionKnown)

  // Nothing to render while the session is unknown: the splash from index.html is still
  // covering the screen, and drawing a second loading state under it is what caused the jump.
  if (status === 'loading') return null

  return status === 'signedIn' ? <Outlet /> : <Navigate to={paths.signIn} replace />
}
