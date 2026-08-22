import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { AmbientGlow } from '@/components/atoms/AmbientGlow'
import { cn } from '@/lib/utils'
import { navItems } from '../routes'

// Bottom nav on phones, persistent sidebar from md up -- the brief's rule that desktop
// adds context rather than stretching the phone layout.
export function AppShell() {
  const { t } = useTranslation('navigation')

  return (
    <div className="relative min-h-dvh md:flex">
      <AmbientGlow />

      <nav
        aria-label={t('main')}
        className="bg-sidebar/80 fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur-xl md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-t-0 md:border-r"
      >
        <ul className="flex md:flex-col md:gap-1 md:p-3">
          {navItems.map(({ to, labelKey, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[0.6875rem] font-medium transition-colors',
                    'md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm',
                    isActive
                      ? 'text-primary md:bg-sidebar-accent'
                      : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {t(labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  )
}
