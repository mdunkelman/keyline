import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/** Displays a keyboard key or shortcut. */
export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      {...props}
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line-strong bg-surface px-1 font-mono text-2xs text-fg-muted shadow-[inset_0_-1px_0_var(--color-line-strong)]',
        className,
      )}
    />
  )
}
