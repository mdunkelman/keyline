import type { ReactNode } from 'react'
import { Switch as RACSwitch, type SwitchProps as RACSwitchProps } from 'react-aria-components'
import { composeClassName } from '../../lib/rac'

export interface SwitchProps extends Omit<RACSwitchProps, 'children'> {
  children?: ReactNode
  description?: ReactNode
  /** Put the control after the label — useful in settings lists. */
  labelPosition?: 'start' | 'end'
}

/**
 * An on/off toggle that takes effect immediately (no form submit).
 * Use a Checkbox instead when the choice is applied later.
 * Rendered as `role="switch"` via a visually hidden input.
 */
export function Switch({ children, description, labelPosition = 'end', className, ...props }: SwitchProps) {
  const label = (children || description) && (
    <span className="flex flex-1 flex-col gap-0.5">
      {children && <span className="leading-5">{children}</span>}
      {description && <span className="text-xs text-fg-muted">{description}</span>}
    </span>
  )
  return (
    <RACSwitch
      {...props}
      className={composeClassName(
        className,
        'group flex items-start gap-2.5 text-sm text-fg outline-none is-disabled:cursor-not-allowed is-disabled:text-fg-disabled',
      )}
    >
      {labelPosition === 'start' && label}
      <span
        aria-hidden
        className={
          'relative mt-0.5 flex h-4 w-7 shrink-0 items-center rounded-full border border-line-input bg-surface-pressed px-px transition-colors duration-150 ' +
          'group-data-[hovered]:border-fg-subtle ' +
          'group-data-[selected]:border-accent-pressed group-data-[selected]:bg-accent ' +
          'group-data-[focus-visible]:focus-outline ' +
          'group-data-[disabled]:border-line group-data-[disabled]:bg-surface-hover'
        }
      >
        <span
          className={
            'size-3 rounded-full bg-surface shadow-xs transition-transform duration-150 ease-out-quint ' +
            'group-data-[selected]:translate-x-3 group-data-[selected]:bg-on-accent ' +
            'group-data-[disabled]:bg-fg-disabled'
          }
        />
      </span>
      {labelPosition === 'end' && label}
    </RACSwitch>
  )
}
