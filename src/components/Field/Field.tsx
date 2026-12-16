import {
  FieldError as RACFieldError,
  Label as RACLabel,
  Text,
  type FieldErrorProps,
  type LabelProps,
  type TextProps,
} from 'react-aria-components'
import { CircleAlert } from 'lucide-react'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'

/*
 * Field anatomy shared by every form control:
 *
 *   Label  (required marker)
 *   [ control ]
 *   Description  — or —  FieldError (replaces description when invalid)
 *
 * React Aria wires these together via slots: the label becomes the control's
 * accessible name, and description/error are linked with aria-describedby.
 */

export function Label({ className, children, isRequired, ...props }: LabelProps & { isRequired?: boolean }) {
  return (
    <RACLabel {...props} className={cn('w-fit text-sm font-medium text-fg', className)}>
      {children}
      {isRequired && (
        <span aria-hidden className="ml-0.5 text-danger-text">
          *
        </span>
      )}
    </RACLabel>
  )
}

export function Description({ className, ...props }: TextProps) {
  return <Text {...props} slot="description" className={cn('text-xs text-fg-muted', className)} />
}

export function FieldError({ className, children, ...props }: FieldErrorProps) {
  return (
    <RACFieldError
      {...props}
      className={composeClassName(className, 'flex items-start gap-1 text-xs text-danger-text')}
    >
      {(values) => (
        <>
          <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
          <span>{typeof children === 'function' ? children(values) : (children ?? values.validationErrors.join(' '))}</span>
        </>
      )}
    </RACFieldError>
  )
}

/** Shared visual treatment for text-like inputs (input, textarea, select trigger, search). */
export const fieldControl =
  'rounded-md border border-line-input bg-field text-sm text-fg shadow-control-subtle outline-none transition-[border-color,box-shadow] duration-100 ' +
  'placeholder:text-fg-subtle ' +
  'data-[hovered]:border-fg-subtle ' +
  'data-[focus-within]:border-fg data-[focused]:border-fg data-[focus-within]:ring-3 data-[focused]:ring-3 ring-fg/10 ' +
  'data-[invalid]:border-danger-solid data-[invalid]:ring-danger-solid/15 ' +
  'data-[disabled]:cursor-not-allowed data-[disabled]:border-line data-[disabled]:bg-surface-sunken data-[disabled]:text-fg-disabled data-[disabled]:shadow-none'

export const fieldStack = 'group flex flex-col gap-1.5'
