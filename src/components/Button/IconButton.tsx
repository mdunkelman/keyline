import { forwardRef, type ReactNode } from 'react'
import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components'
import { composeClassName } from '../../lib/rac'
import { buttonBase, buttonVariants, type ButtonSize, type ButtonVariant } from './Button'

export interface IconButtonProps extends Omit<RACButtonProps, 'children'> {
  /** Required: icon-only buttons have no visible text, so this is their accessible name. */
  'aria-label': string
  icon: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
}

const sizes: Record<ButtonSize, string> = {
  sm: 'size-7 [&_svg]:size-3.5',
  md: 'size-8 [&_svg]:size-4',
  lg: 'size-10 [&_svg]:size-4',
}

/** A square, icon-only button. Pair with a Tooltip that repeats the label for sighted users. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, variant = 'ghost', size = 'md', className, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      {...props}
      className={composeClassName(className, `${buttonBase} ${buttonVariants[variant]} ${sizes[size]} px-0`)}
    >
      {icon}
    </RACButton>
  )
})
