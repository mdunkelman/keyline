import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { IconButton } from '../Button'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  title?: ReactNode
  /** Actions such as a link or small buttons, rendered after the message. */
  actions?: ReactNode
  /** Shows a dismiss button when provided. */
  onDismiss?: () => void
  /**
   * Set when the alert appears in response to something the user did
   * (e.g. a failed save) so screen readers announce it. Static page-level
   * alerts should leave this off to avoid noisy announcements.
   */
  live?: boolean
}

const tones: Record<AlertTone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: 'bg-info-subtle border-info-line', icon: 'text-info-text', Icon: Info },
  success: { box: 'bg-success-subtle border-success-line', icon: 'text-success-text', Icon: CircleCheck },
  warning: { box: 'bg-warning-subtle border-warning-line', icon: 'text-warning-text', Icon: TriangleAlert },
  danger: { box: 'bg-danger-subtle border-danger-line', icon: 'text-danger-text', Icon: CircleAlert },
}

/** An inline message about system state that needs the user's attention. */
export function Alert({ tone = 'info', title, actions, onDismiss, live, className, children, ...props }: AlertProps) {
  const { box, icon, Icon } = tones[tone]
  return (
    <div
      {...props}
      role={live ? (tone === 'danger' ? 'alert' : 'status') : props.role}
      className={cn('flex gap-2.5 rounded-lg border px-3 py-2.5 text-sm text-fg', box, className)}
    >
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', icon)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-3">
        <div className="flex-1">
          {title && <p className="font-medium">{title}</p>}
          {children && <div className={title ? 'text-fg-muted' : undefined}>{children}</div>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <IconButton
          aria-label="Dismiss"
          size="sm"
          icon={<X />}
          onPress={onDismiss}
          className="-my-1 -mr-1.5"
        />
      )}
    </div>
  )
}
