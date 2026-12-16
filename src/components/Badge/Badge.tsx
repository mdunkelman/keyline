import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  /** Show a leading status dot. Use for states (Active, Expiring); omit for categories (Agent, Service). */
  dot?: boolean
  /** Monospace treatment for machine values like scopes or versions. */
  mono?: boolean
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-neutral-subtle text-neutral-text border-neutral-line',
  accent: 'bg-accent-subtle text-accent-text border-accent-line',
  success: 'bg-success-subtle text-success-text border-success-line',
  warning: 'bg-warning-subtle text-warning-text border-warning-line',
  danger: 'bg-danger-subtle text-danger-text border-danger-line',
  info: 'bg-info-subtle text-info-text border-info-line',
}

/**
 * Compact, non-interactive label for status or category.
 * Meaning never relies on color alone: the text always states the status.
 */
export function Badge({ tone = 'neutral', dot, mono, className, children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-1.5 text-xs font-medium',
        mono && 'font-mono text-2xs',
        tones[tone],
        className,
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-[1px] bg-current" />}
      {children}
    </span>
  )
}
