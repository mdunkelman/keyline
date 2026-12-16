import { Search, X } from 'lucide-react'
import {
  Button,
  Group,
  Input,
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { composeClassName } from '../../lib/rac'
import { Label, fieldControl, fieldStack } from '../Field'

export interface SearchFieldProps extends RACSearchFieldProps {
  label?: string
  placeholder?: string
  size?: 'sm' | 'md'
}

/**
 * Text input for filtering and search. Escape clears the value, and a clear
 * button appears when there's text. Provide `label` or `aria-label`.
 */
export function SearchField({ label, placeholder = 'Search', size = 'md', className, ...props }: SearchFieldProps) {
  return (
    <RACSearchField {...props} className={composeClassName(className, cn(fieldStack, 'min-w-40'))}>
      {label && <Label>{label}</Label>}
      <Group className={cn(fieldControl, size === 'sm' ? 'h-7' : 'h-8', 'flex items-center gap-2 pl-2.5 pr-1')}>
        <Search aria-hidden className="size-4 shrink-0 text-fg-subtle" />
        <Input
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:hidden"
        />
        <Button className="flex size-6 items-center justify-center rounded-sm text-fg-subtle outline-none group-data-[empty]:invisible is-hovered:bg-surface-hover is-hovered:text-fg is-focus-visible:focus-outline">
          <X aria-hidden className="size-3.5" />
        </Button>
      </Group>
    </RACSearchField>
  )
}
