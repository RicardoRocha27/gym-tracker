import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Product-blind: every label arrives already translated.
 *
 * Laid out with flex rather than an absolutely-positioned icon over a styled input. The
 * blur and background belong to the wrapper: put backdrop-blur on the input and it becomes
 * its own compositing layer, painting straight over the icon beside it.
 */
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
    <div
      className={cn(
        'bg-card/50 focus-within:border-white/25 focus-within:ring-ring/60 flex h-14 items-center gap-3 rounded-full border border-white/15 pr-2 pl-5 backdrop-blur-sm transition-colors focus-within:ring-2',
        className,
      )}
    >
      <Search className="text-muted-foreground size-[1.15rem] shrink-0" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-base outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="text-muted-foreground hover:text-foreground shrink-0 rounded-full p-2"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
