import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Product-blind: every label arrives already translated. */
export function SearchField({
  value,
  onChange,
  placeholder,
  clearLabel,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  clearLabel: string
  className?: string
}) {
  return (
    <div className={cn('relative', className)}>
      <Search
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-[1.15rem] -translate-y-1/2"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="bg-card placeholder:text-muted-foreground focus-visible:ring-ring h-13 w-full rounded-full border pr-12 pl-11 text-base outline-none focus-visible:ring-2 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
