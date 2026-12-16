import { forwardRef, type ReactNode } from 'react'
import {
  Group,
  Input,
  TextArea,
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
  type ValidationResult,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'
import { Description, FieldError, Label, fieldControl, fieldStack } from '../Field'

export interface TextFieldProps extends RACTextFieldProps {
  label?: string
  description?: string
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
  /** Leading icon or text (e.g. a search icon or `https://`). */
  prefix?: ReactNode
  /** Trailing element (e.g. a unit or a button). */
  suffix?: ReactNode
  /** Render a multi-line textarea instead of a single-line input. */
  multiline?: boolean
  rows?: number
  size?: 'sm' | 'md'
  /** Use the monospace face — for IDs, keys, scopes and other machine values. */
  mono?: boolean
}

/**
 * A labelled text input with description and validation message.
 * Supports native constraint validation (`isRequired`, `type="email"`, `pattern`)
 * and custom `validate` functions via React Aria.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, description, errorMessage, placeholder, prefix, suffix, multiline, rows = 3, size = 'md', mono, className, ...props },
  ref,
) {
  const height = size === 'sm' ? 'h-7' : 'h-8'
  return (
    <RACTextField {...props} className={composeClassName(className, fieldStack)}>
      {label && <Label isRequired={props.isRequired}>{label}</Label>}
      {multiline ? (
        <TextArea
          placeholder={placeholder}
          rows={rows}
          className={cn(fieldControl, 'min-h-16 resize-y px-2.5 py-1.5', mono && 'font-mono text-xs')}
        />
      ) : (
        <Group className={cn(fieldControl, height, 'flex items-center gap-2 px-2.5')}>
          {prefix && <span className="flex shrink-0 items-center text-fg-subtle [&_svg]:size-4">{prefix}</span>}
          <Input
            ref={ref}
            placeholder={placeholder}
            className={cn(
              'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed',
              mono && 'font-mono text-xs',
            )}
          />
          {suffix && <span className="flex shrink-0 items-center text-fg-muted">{suffix}</span>}
        </Group>
      )}
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
})
