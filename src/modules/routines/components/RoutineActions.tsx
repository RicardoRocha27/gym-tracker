import { Archive, ArchiveRestore, Copy, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/vendor/alert-dialog'
import { paths } from '@/core/navigation/routes'
import { cn } from '@/lib/utils'
import { useArchiveRoutine } from '../api/mutations/useArchiveRoutine'
import { useDeleteRoutine } from '../api/mutations/useDeleteRoutine'
import { useDuplicateRoutine } from '../api/mutations/useDuplicateRoutine'

export function RoutineActions({
  routineId,
  name,
  archived,
}: {
  routineId: string
  name: string
  archived: boolean
}) {
  const { t } = useTranslation('routines')
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  const duplicate = useDuplicateRoutine()
  const archive = useArchiveRoutine()
  const remove = useDeleteRoutine()

  const failed = duplicate.isError || archive.isError || remove.isError

  return (
    <div className="flex shrink-0 items-center gap-1">
      <IconAction
        label={t('edit')}
        to={`${paths.routines}/${routineId}/edit`}
        icon={<Pencil className="size-[1.1rem]" aria-hidden />}
      />

      <IconAction
        label={duplicate.isPending ? t('duplicating') : t('duplicate')}
        disabled={duplicate.isPending}
        onClick={() =>
          duplicate.mutate(
            { id: routineId, name: t('copyOf', { name }) },
            { onSuccess: (id) => navigate(`${paths.routines}/${id}`) },
          )
        }
        icon={<Copy className="size-[1.1rem]" aria-hidden />}
      />

      <IconAction
        label={archived ? t('unarchive') : t('archive')}
        disabled={archive.isPending}
        onClick={() => archive.mutate({ id: routineId, archived: !archived })}
        icon={
          archived ? (
            <ArchiveRestore className="size-[1.1rem]" aria-hidden />
          ) : (
            <Archive className="size-[1.1rem]" aria-hidden />
          )
        }
      />

      <IconAction
        label={t('delete')}
        destructive
        onClick={() => setConfirming(true)}
        icon={<Trash2 className="size-[1.1rem]" aria-hidden />}
      />

      {failed && (
        <p role="alert" className="text-destructive sr-only">
          {t('actionFailed')}
        </p>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(routineId, {
                  onSuccess: () => navigate(paths.routines, { replace: true }),
                })
              }
            >
              {remove.isPending ? t('deleting') : t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/**
 * Icon-only, which these four can carry: a pencil, a copy, an archive box and a bin are
 * conventional in a way a flame is not. Each still has an accessible name, and the two
 * destructive-feeling ones are recoverable -- archiving toggles back, and deleting confirms
 * first.
 */
function IconAction({
  label,
  icon,
  to,
  onClick,
  disabled,
  destructive,
}: {
  label: string
  icon: React.ReactNode
  to?: string
  onClick?: () => void
  disabled?: boolean
  destructive?: boolean
}) {
  const className = cn(
    'grid size-11 shrink-0 place-items-center rounded-full border border-white/10 transition-colors disabled:opacity-40',
    destructive
      ? 'text-destructive hover:border-destructive/40'
      : 'text-muted-foreground hover:text-foreground hover:border-white/20',
  )

  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={className}>
        {icon}
      </Link>
    )
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      {icon}
    </button>
  )
}
