import type { ReactNode } from 'react'

/**
 * Eyebrow, then a title row that carries the page actions, then the
 * description. Actions align with the title (not the description), so they
 * stay put whether the description wraps to one line or three.
 */
export function PageHeader({ eyebrow, title, description, actions, meta }: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  meta?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      {eyebrow && <span className="font-mono text-2xs uppercase tracking-label text-fg-muted">{eyebrow}</span>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {meta}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {description && <p className="max-w-2xl text-md text-fg-muted">{description}</p>}
    </div>
  )
}
