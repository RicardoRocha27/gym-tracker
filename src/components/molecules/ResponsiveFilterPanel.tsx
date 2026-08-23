import type { ReactNode } from 'react'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/vendor/drawer'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/vendor/popover'
import { useIsMobile } from '@/lib/hooks/use-mobile'

/**
 * A bottom drawer on phones, a popover on wide screens. Product-blind: it knows nothing
 * about what is being filtered.
 *
 * Two components rather than one styled both ways, because they are not the same
 * interaction -- a drawer is dragged and dismissed by swipe, a popover closes on outside
 * click and is anchored to its trigger. Sharing one implementation would mean losing one of
 * those behaviours.
 */
export function ResponsiveFilterPanel({
  trigger,
  title,
  children,
  open,
  onOpenChange,
}: {
  trigger: ReactNode
  title: string
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>{title}</DrawerTitle>
          </DrawerHeader>
          <div className="max-h-[65dvh] overflow-y-auto overscroll-contain px-4 pb-8">
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] overflow-hidden p-0">
        <p className="border-b px-4 py-3 text-sm font-semibold">{title}</p>
        <div
          className="overflow-y-auto overscroll-contain p-4"
          // Radix measures the space between the trigger and the viewport edge and exposes
          // it here, so the panel uses what is actually available rather than a guessed
          // fraction of the screen. The fallback keeps it bounded if the var is ever absent.
          style={{
            maxHeight: 'min(32rem, var(--radix-popover-content-available-height, 70dvh))',
          }}
        >
          {children}
        </div>
      </PopoverContent>
    </Popover>
  )
}
