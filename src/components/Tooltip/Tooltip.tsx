import type { ReactNode } from 'react'
import {
  OverlayArrow,
  Tooltip as RACTooltip,
  TooltipTrigger,
  type TooltipProps as RACTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components'
import { composeClassName } from '../../lib/rac'

export interface TooltipProps extends Omit<RACTooltipProps, 'children'> {
  children: ReactNode
}

/**
 * Short, supplementary label shown on hover and keyboard focus.
 * Never put essential information or interactive content in a tooltip:
 * touch users can't hover, and the content isn't reachable by Tab.
 */
export function Tooltip({ children, className, offset = 8, ...props }: TooltipProps) {
  return (
    <RACTooltip
      {...props}
      offset={offset}
      className={composeClassName(
        className,
        'group max-w-64 rounded-md bg-inverse px-2 py-1 text-xs font-medium text-fg-inverse shadow-md ' +
          'data-[entering]:animate-pop-in data-[exiting]:animate-pop-out',
      )}
    >
      <OverlayArrow>
        <svg
          width={8}
          height={8}
          viewBox="0 0 8 8"
          className="fill-inverse group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90"
        >
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </RACTooltip>
  )
}

export interface TooltipTriggerProps extends TooltipTriggerComponentProps {}

/** Wraps a focusable trigger (e.g. an IconButton) and a Tooltip. */
export function TooltipTriggerWrapper({ delay = 400, closeDelay = 100, ...props }: TooltipTriggerProps) {
  return <TooltipTrigger delay={delay} closeDelay={closeDelay} {...props} />
}

export { TooltipTriggerWrapper as TooltipTrigger }
