import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Header,
  Keyboard,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  MenuTrigger,
  Popover,
  Separator,
  type MenuItemProps as RACMenuItemProps,
  type MenuProps as RACMenuProps,
  type MenuSectionProps,
  type PopoverProps,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'
import { popoverClass } from '../Select'

export { MenuTrigger }

export interface MenuProps<T> extends RACMenuProps<T> {
  placement?: PopoverProps['placement']
}

/**
 * A dropdown list of actions. Arrow keys navigate, typeahead jumps to
 * items, Escape closes and returns focus to the trigger.
 * Usage: `<MenuTrigger><IconButton/><Menu>…</Menu></MenuTrigger>`
 */
export function Menu<T extends object>({ placement = 'bottom end', className, ...props }: MenuProps<T>) {
  return (
    <Popover placement={placement} offset={4} className={cn(popoverClass, 'min-w-48')}>
      <RACMenu {...props} className={composeClassName(className, 'max-h-[inherit] overflow-auto p-1 outline-none')} />
    </Popover>
  )
}

export interface MenuItemProps extends RACMenuItemProps {
  icon?: ReactNode
  /** Keyboard shortcut hint, e.g. "⌘R". Display only — wire the shortcut separately. */
  shortcut?: string
  /** Destructive actions are tinted red. */
  isDanger?: boolean
}

export function MenuItem({ icon, shortcut, isDanger, className, children, ...props }: MenuItemProps) {
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined)
  return (
    <RACMenuItem
      {...props}
      textValue={textValue}
      className={composeClassName(
        className,
        cn(
          'group flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-sm outline-none [&_svg]:size-4 [&_svg]:shrink-0',
          isDanger
            ? 'text-danger-text data-[focused]:bg-danger-subtle'
            : 'text-fg data-[focused]:bg-surface-hover',
          'data-[disabled]:text-fg-disabled',
        ),
      )}
    >
      {(values) => (
        <>
          {values.selectionMode !== 'none' && (
            <Check aria-hidden className={cn('text-fg', !values.isSelected && 'invisible')} />
          )}
          {icon && <span aria-hidden className={cn('flex', !isDanger && 'text-fg-muted group-data-[focused]:text-fg')}>{icon}</span>}
          <span className="flex-1 truncate">{typeof children === 'function' ? children(values) : children}</span>
          {shortcut && <Keyboard className="font-mono text-2xs text-fg-subtle">{shortcut}</Keyboard>}
        </>
      )}
    </RACMenuItem>
  )
}

export function MenuSection<T extends object>({
  title,
  className,
  children,
  ...props
}: Omit<MenuSectionProps<T>, 'children'> & { title?: string; children: ReactNode }) {
  return (
    <RACMenuSection {...props} className={cn('[&:not(:first-child)]:mt-1', className)}>
      {title && (
        <Header className="px-2 pt-1.5 pb-1 font-mono text-2xs font-medium uppercase tracking-label text-fg-subtle">{title}</Header>
      )}
      {children}
    </RACMenuSection>
  )
}

export function MenuSeparator() {
  return <Separator className="-mx-1 my-1 border-t border-line" />
}
