import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface EmptyStateProps {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Primary next step — usually a Button. */
  action?: ReactNode
  className?: string
}

/**
 * Explains why a view has no content and what to do next.
 * Write it for the situation: "No identities match these filters" is
 * different from "You haven't created any identities yet".
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-12 text-center', className)}>
      {icon && (
        <div
          aria-hidden
          className="flex size-10 items-center justify-center rounded-lg border border-line-strong bg-surface text-fg-muted shadow-xs [&_svg]:size-5"
        >
          {icon}
        </div>
      )}
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-md font-semibold text-fg">{title}</p>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="mt-1 flex gap-2">{action}</div>}
    </div>
  )
}
