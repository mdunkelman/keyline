import { composeRenderProps } from 'react-aria-components'
import { cn } from './cn'

/**
 * React Aria components accept `className` as a string *or* a function of
 * render state (isHovered, isSelected, …). This merges our base classes
 * with either form, letting consumer classes override ours.
 */
export function composeClassName<T>(
  className: string | ((values: T) => string) | undefined,
  base: string | ((values: T) => string),
): string | ((values: T) => string) {
  return composeRenderProps(className, (userClassName, values: T) =>
    cn(typeof base === 'function' ? base(values) : base, userClassName),
  )
}
