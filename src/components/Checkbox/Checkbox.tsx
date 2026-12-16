import { Check, Minus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Checkbox as RACCheckbox, type CheckboxProps as RACCheckboxProps } from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'

export interface CheckboxProps extends Omit<RACCheckboxProps, 'children'> {
  children?: ReactNode
  /** Secondary line under the label. */
  description?: ReactNode
}

/**
 * Binary choice, with an indeterminate state for "some selected".
 * The native input is visually hidden but stays in the DOM, so form
 * submission, keyboard and screen readers work as with a real checkbox.
 */
export function Checkbox({ children, description, className, ...props }: CheckboxProps) {
  return (
    <RACCheckbox
      {...props}
      className={composeClassName(
        className,
        'group flex items-start gap-2 text-sm text-fg outline-none is-disabled:cursor-not-allowed is-disabled:text-fg-disabled',
      )}
    >
      {({ isSelected, isIndeterminate }) => (
        <>
          <span
            aria-hidden
            className={cn(
              'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-xs border transition-colors duration-100',
              'border-line-input bg-field shadow-control-subtle',
              'group-data-[hovered]:border-fg-subtle',
              'group-data-[focus-visible]:focus-outline',
              (isSelected || isIndeterminate) &&
                'border-accent-pressed bg-accent text-on-accent group-data-[hovered]:border-accent-pressed group-data-[hovered]:bg-accent-hover',
              'group-data-[invalid]:border-danger-solid',
              'group-data-[disabled]:border-line group-data-[disabled]:bg-surface-hover group-data-[disabled]:text-fg-disabled',
            )}
          >
            {isIndeterminate ? (
              <Minus className="size-3" strokeWidth={3} />
            ) : isSelected ? (
              <Check className="size-3" strokeWidth={3} />
            ) : null}
          </span>
          {(children || description) && (
            <span className="flex flex-col gap-0.5">
              {children && <span className="leading-5">{children}</span>}
              {description && <span className="text-xs text-fg-muted">{description}</span>}
            </span>
          )}
        </>
      )}
    </RACCheckbox>
  )
}
