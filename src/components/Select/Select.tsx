import { Check, ChevronsUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  Select as RACSelect,
  SelectValue,
  type ListBoxItemProps,
  type SelectProps as RACSelectProps,
  type ValidationResult,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'
import { Description, FieldError, Label, fieldControl, fieldStack } from '../Field'

export interface SelectProps<T extends object> extends Omit<RACSelectProps<T>, 'children'> {
  label?: string
  description?: string
  errorMessage?: string | ((validation: ValidationResult) => string)
  items?: Iterable<T>
  children: ReactNode | ((item: T) => ReactNode)
  size?: 'sm' | 'md'
  /** Text shown before the value inside the trigger, e.g. "Status". Useful for compact filter bars. */
  inlineLabel?: string
}

/**
 * Pick one option from a short list. The listbox supports typeahead,
 * arrow-key navigation and Home/End. For long or searchable lists, use a combobox.
 */
export function Select<T extends object>({
  label,
  description,
  errorMessage,
  items,
  children,
  size = 'md',
  inlineLabel,
  className,
  ...props
}: SelectProps<T>) {
  return (
    <RACSelect
      {...props}
      // Without a visible <Label>, the inline prefix doubles as the accessible name.
      aria-label={props['aria-label'] ?? (label ? undefined : inlineLabel)}
      className={composeClassName(className, fieldStack)}
    >
      {label && <Label isRequired={props.isRequired}>{label}</Label>}
      <Button
        className={cn(
          fieldControl,
          size === 'sm' ? 'h-7' : 'h-8',
          'flex w-full cursor-default items-center gap-2 pl-2.5 pr-2 text-left',
          'is-focus-visible:border-fg is-focus-visible:ring-3 is-pressed:bg-surface-sunken',
          'group-data-[invalid]:border-danger-solid',
          // Inline prefix as generated content: React Aria names the trigger "<value> <label>",
          // so keeping the prefix out of the DOM text keeps visible text inside the name (WCAG 2.5.3).
          inlineLabel && 'before:shrink-0 before:text-fg-muted before:content-[attr(data-inline-label)]',
        )}
        data-inline-label={inlineLabel}
      >
        {/* Show only the option's text: items can contain descriptions and icons that don't fit a trigger. */}
        <SelectValue className="flex-1 truncate data-[placeholder]:text-fg-subtle">
          {({ isPlaceholder, selectedText, defaultChildren }) => (isPlaceholder ? defaultChildren : selectedText)}
        </SelectValue>
        <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
      </Button>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
      <Popover className={popoverClass + ' min-w-(--trigger-width)'}>
        <ListBox items={items} className="max-h-72 overflow-auto p-1 outline-none">
          {children}
        </ListBox>
      </Popover>
    </RACSelect>
  )
}

/** Shared popover surface used by Select, Menu and other floating panels. */
export const popoverClass =
  'rounded-lg border border-line-strong bg-surface-raised text-fg shadow-md outline-none ' +
  'data-[entering]:animate-pop-in data-[exiting]:animate-pop-out'

export interface SelectItemProps extends ListBoxItemProps {
  description?: ReactNode
}

export function SelectItem({ className, children, description, ...props }: SelectItemProps) {
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined)
  return (
    <ListBoxItem
      {...props}
      textValue={textValue}
      className={composeClassName(
        className,
        'group flex cursor-default items-start gap-2 rounded-sm py-1.5 pl-2 pr-2 text-sm text-fg outline-none ' +
          'data-[focused]:bg-surface-hover data-[disabled]:text-fg-disabled',
      )}
    >
      {(values) => (
        <>
          <span className="flex flex-1 flex-col">
            <span className={values.isSelected ? 'font-medium' : undefined}>
              {typeof children === 'function' ? children(values) : children}
            </span>
            {description && <span className="text-xs text-fg-muted">{description}</span>}
          </span>
          <Check aria-hidden className={cn('mt-0.5 size-4 shrink-0 text-fg', !values.isSelected && 'invisible')} />
        </>
      )}
    </ListBoxItem>
  )
}
