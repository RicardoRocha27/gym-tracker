import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { AmbientGlow } from '@/components/atoms/AmbientGlow'
import { cn } from '@/lib/utils'
import { navItems } from '../routes'

/**
 * A floating glass bar on phones, a persistent sidebar from md up -- the brief's rule that
 * desktop adds context rather than stretching the phone layout.
 *
 * On mobile only the active tab shows its label. That is what lets five tabs sit at a
 * comfortable size instead of five crushed ones, and it puts the accent on exactly one
 * thing. The label stays in the DOM as sr-only when inactive, so every tab still has an
 * accessible name; md brings all five labels back with not-sr-only.
 */
/**
 * `banner` is a slot rather than a component this layer imports. Anything worth pinning above
 * every screen belongs to a feature, and core/ may not depend on one -- app/ fills it.
 */
export function AppShell({ banner }: { banner?: ReactNode }) {
  const { t } = useTranslation('navigation')

  return (
    <div className="relative min-h-dvh md:flex md:items-start">
      <AmbientGlow />

      <nav
        aria-label={t('main')}
        className={cn(
          'fixed bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/12 bg-black/45 p-1.5 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)] backdrop-blur-xl',
          // bottom-auto and left-auto matter: the mobile pill is centred with left-1/2, which a
          // static element ignored but a sticky one obeys -- without resetting them the sidebar
          // sits halfway across the page.
          'md:bg-sidebar/60 md:sticky md:top-0 md:bottom-auto md:left-auto md:h-dvh md:w-60 md:shrink-0 md:translate-x-0 md:overflow-y-auto md:rounded-none md:border-0 md:border-r md:p-3 md:shadow-none',
        )}
      >
        <ul className="flex items-center gap-1 md:flex-col md:items-stretch md:gap-1">
          {navItems.map(({ to, labelKey, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-full text-sm font-medium transition-colors',
                    'md:justify-start md:gap-3 md:px-3 md:py-2.5',
                    isActive
                      ? 'bg-primary text-primary-foreground px-4 py-2.5 font-semibold'
                      : 'text-muted-foreground hover:text-foreground px-3 py-2.5',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className={cn(!isActive && 'sr-only md:not-sr-only')}>{t(labelKey)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="flex-1 pb-28 md:pb-0">
        {banner}
        <Outlet />
      </main>
    </div>
  )
}
