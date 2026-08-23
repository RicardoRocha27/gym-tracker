import { useTranslation } from 'react-i18next'
import { AmbientGlow } from '@/components/atoms/AmbientGlow'
import { Wordmark } from '@/components/atoms/Wordmark'
import { Button } from '@/components/vendor/button'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useGoogleSignIn } from '../hooks/useGoogleSignIn'

export function SignInPage() {
  const { t } = useTranslation('auth')
  const { signIn, pending, error } = useGoogleSignIn()

  useHideSplash(true)

  return (
    <main className="relative flex min-h-dvh flex-col items-center px-6 py-10">
      <AmbientGlow accent />

      <Wordmark name={t('product')} />

      <div className="flex w-full max-w-sm flex-1 flex-col justify-center gap-5 text-center">
        <h1 className="text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.035em] text-balance">
          {t('headline')}
        </h1>
        <p className="text-muted-foreground text-[1.0625rem] leading-relaxed text-balance">
          {t('pitch')}
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col items-center gap-4">
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {t('genericError')}
          </p>
        )}

        <Button
          size="lg"
          onClick={signIn}
          disabled={pending}
          className="h-14 w-full rounded-full text-base font-semibold"
        >
          {pending ? t('openingGoogle') : t('continueWithGoogle')}
        </Button>

        <p className="text-muted-foreground text-sm">{t('signInHint')}</p>
        <p className="text-muted-foreground/70 max-w-[19rem] text-center text-xs leading-relaxed text-balance">
          {t('terms')}
        </p>
      </div>
    </main>
  )
}
