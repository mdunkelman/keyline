import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  Link,
  type BreadcrumbProps as RACBreadcrumbProps,
  type BreadcrumbsProps,
  type LinkProps,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'

/**
 * Shows where the current page sits in the hierarchy. Rendered as a
 * `nav` + ordered list; the last item gets `aria-current="page"`.
 */
export function Breadcrumbs<T extends object>({ className, 'aria-label': ariaLabel = 'Breadcrumbs', ...props }: BreadcrumbsProps<T>) {
  // React Aria renders the <ol>; the landmark <nav> is ours.
  return (
    <nav aria-label={ariaLabel} className="min-w-0">
      <RACBreadcrumbs {...props} className={cn('flex min-w-0 items-center gap-1 text-sm', className)} />
    </nav>
  )
}

export interface BreadcrumbProps extends RACBreadcrumbProps {
  href?: LinkProps['href']
}

export function Breadcrumb({ href, children, className, ...props }: BreadcrumbProps) {
  return (
    <RACBreadcrumb {...props} className={composeClassName(className, 'flex min-w-0 items-center gap-1')}>
      {({ isCurrent }) => (
        <>
          <Link
            href={href}
            className={
              'truncate rounded-xs text-fg-muted outline-none transition-colors ' +
              'data-[hovered]:text-fg data-[focus-visible]:focus-outline ' +
              'data-[current]:font-medium data-[current]:text-fg'
            }
          >
            {children as ReactNode}
          </Link>
          {!isCurrent && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />}
        </>
      )}
    </RACBreadcrumb>
  )
}
