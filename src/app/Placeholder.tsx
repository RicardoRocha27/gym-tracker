import { useTranslation } from 'react-i18next'
import { useAuth } from '@/core/auth/hooks/useAuth'
import { useSignOut } from '@/core/auth/hooks/useSignOut'
import { useHideSplash } from '@/core/boot/useHideSplash'
import type { NavLabelKey } from '@/core/navigation/routes'

export function Placeholder({ titleKey }: { titleKey: NavLabelKey }) {
  const { t } = useTranslation('navigation')
  const { t: tAuth } = useTranslation('auth')
  const { session } = useAuth()
  const { signOut, pending } = useSignOut()

  // Nothing to fetch, so ready as soon as it renders.
  useHideSplash(true)

  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-muted-foreground text-sm break-words">
          {tAuth('signedInAs', { email: session?.user.email })}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{t(titleKey)}</h1>
      </header>
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="text-muted-foreground self-start text-sm underline"
      >
        {tAuth('signOut')}
      </button>
    </div>
  )
}
