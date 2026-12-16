import {
  Tab as RACTab,
  TabList as RACTabList,
  TabPanel as RACTabPanel,
  Tabs as RACTabs,
  type TabListProps,
  type TabPanelProps,
  type TabProps as RACTabProps,
  type TabsProps,
} from 'react-aria-components'
import type { ReactNode } from 'react'
import { composeClassName } from '../../lib/rac'

/**
 * Switch between related views in the same context. Arrow keys move between
 * tabs (roving tabindex); Tab moves focus into the active panel.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return <RACTabs {...props} className={composeClassName(className, 'flex flex-col')} />
}

export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  return (
    <RACTabList
      {...props}
      className={composeClassName(className, 'flex gap-1 overflow-x-auto border-b border-line')}
    />
  )
}

export interface TabProps extends RACTabProps {
  /** Optional count shown after the label (e.g. number of items in the view). */
  count?: number
  children?: ReactNode
}

export function Tab({ className, children, count, ...props }: TabProps) {
  return (
    <RACTab
      {...props}
      className={composeClassName(
        className,
        'group relative flex h-9 cursor-default items-center gap-1.5 whitespace-nowrap rounded-t-sm px-2.5 text-sm font-medium text-fg-muted outline-none transition-colors ' +
          'is-hovered:text-fg is-selected:text-fg is-disabled:text-fg-disabled ' +
          'is-focus-visible:focus-outline is-focus-visible:-outline-offset-2 ' +
          // Selected indicator: an accent rule sitting on the list's border
          'after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent is-selected:after:bg-accent',
      )}
    >
      {children}
      {count !== undefined && (
        <span className="rounded-xs bg-neutral-subtle px-1 font-mono text-2xs text-fg-muted group-data-[selected]:bg-accent-subtle group-data-[selected]:text-accent-text">
          {count}
        </span>
      )}
    </RACTab>
  )
}

export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <RACTabPanel
      {...props}
      className={composeClassName(className, 'pt-4 outline-none is-focus-visible:focus-outline')}
    />
  )
}
