import { cn } from '../../lib/cn'

/**
 * Placeholder shape shown while content loads. Decorative: mark the loading
 * region with `aria-busy` on its container rather than labelling each skeleton.
 */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block h-3 animate-shimmer rounded-sm bg-surface-pressed', className)} />
}
