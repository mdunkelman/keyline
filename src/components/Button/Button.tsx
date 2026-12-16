import { forwardRef, type ReactNode } from 'react'
import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components'
import { composeClassName } from '../../lib/rac'
import { Spinner } from '../Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends RACButtonProps {
  /** Visual emphasis. Use one `primary` per view for the main action. */
  variant?: ButtonVariant
  size?: ButtonSize
  /** Icon rendered before the label. Decorative — the label names the button. */
  iconStart?: ReactNode
  /** Icon rendered after the label (e.g. a chevron for disclosure). */
  iconEnd?: ReactNode
}

export const buttonBase =
  'relative inline-flex shrink-0 cursor-default select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md border font-medium outline-none transition-[background-color,border-color,color,box-shadow] duration-100 ' +
  'is-focus-visible:focus-outline is-disabled:cursor-not-allowed is-disabled:shadow-none [&_svg]:shrink-0'

export const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-accent text-on-accent shadow-control is-hovered:bg-accent-hover is-pressed:bg-accent-pressed ' +
    'is-disabled:bg-surface-hover is-disabled:text-fg-disabled',
  secondary:
    'border-line-strong bg-surface text-fg shadow-xs is-hovered:bg-surface-hover is-pressed:bg-surface-pressed ' +
    'is-disabled:border-line is-disabled:bg-surface is-disabled:text-fg-disabled',
  ghost:
    'border-transparent bg-transparent text-fg-muted is-hovered:bg-surface-hover is-hovered:text-fg is-pressed:bg-surface-pressed ' +
    'is-disabled:bg-transparent is-disabled:text-fg-disabled',
  danger:
    'border-transparent bg-danger-solid text-on-danger shadow-control is-hovered:bg-danger-solid-hover is-pressed:bg-danger-solid-hover ' +
    'is-disabled:bg-surface-hover is-disabled:text-fg-disabled',
}

export const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-7 px-2.5 text-xs [&_svg]:size-3.5',
  md: 'h-8 px-3 text-sm [&_svg]:size-4',
  lg: 'h-10 px-4 text-md [&_svg]:size-4',
}

/**
 * Triggers an action. Built on React Aria's `Button`, which normalizes
 * press events across mouse, touch and keyboard and handles `isDisabled`
 * and `isPending` semantics.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', iconStart, iconEnd, className, children, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      {...props}
      className={composeClassName(className, buttonBase + ' ' + buttonVariants[variant] + ' ' + buttonSizes[size])}
    >
      {(renderProps) => (
        <>
          {/* While pending, hide the label with opacity (not visibility) so the button keeps
              its width AND its accessible name. */}
          <span className={renderProps.isPending ? 'flex items-center gap-1.5 opacity-0' : 'contents'}>
            {iconStart}
            {typeof children === 'function' ? children(renderProps) : children}
            {iconEnd}
          </span>
          {renderProps.isPending && (
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner size={size === 'sm' ? 'sm' : 'md'} aria-hidden />
            </span>
          )}
        </>
      )}
    </RACButton>
  )
})
