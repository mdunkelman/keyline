import { createColumnHelper } from '@tanstack/react-table'
import { SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { identities, statusLabels, typeLabels, type Identity } from '../../app/data/identities'
import { compactNumber, relativeTime } from '../../app/data/format'
import { Badge, type BadgeTone } from '../Badge'
import { Button } from '../Button'
import { EmptyState } from '../EmptyState'
import { Select, SelectItem } from '../Select'
import { SearchField } from '../TextField'
import { DataTable } from './DataTable'

/**
 * Tabular data with sorting, row selection, filtering and pagination.
 *
 * **Division of labor:** TanStack Table is headless. It computes sorted,
 * filtered and paged rows and tracks selection. Keyline renders semantic
 * `<table>` markup, sets `aria-sort` on sortable headers, labels each row
 * checkbox, and owns density and visual design. Filters live outside the
 * table, so each screen composes its own toolbar.
 */
const meta = preview.meta({
  title: 'Components/DataTable',
  component: DataTable<Identity>,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
})

const statusTone: Record<Identity['status'], BadgeTone> = {
  active: 'success',
  expiring: 'warning',
  disabled: 'neutral',
  revoked: 'danger',
}

const col = createColumnHelper<Identity>()
const columns = [
  col.accessor('name', {
    header: 'Identity',
    cell: (c) => (
      <div className="flex flex-col">
        <span className="font-medium">{c.getValue()}</span>
        <span className="font-mono text-2xs text-fg-muted">{c.row.original.id}</span>
      </div>
    ),
  }),
  col.accessor('type', { header: 'Type', cell: (c) => <Badge>{typeLabels[c.getValue()]}</Badge> }),
  col.accessor('owner', { header: 'Owner', cell: (c) => <span className="text-fg-muted">{c.getValue()}</span> }),
  col.accessor('requestsLast24h', {
    header: 'Req / 24h',
    meta: { align: 'end' },
    cell: (c) => <span className="font-mono text-xs tabular-nums">{compactNumber(c.getValue())}</span>,
  }),
  col.accessor('lastUsedAt', {
    header: 'Last used',
    sortUndefined: 'last',
    cell: (c) => <span className="text-fg-muted">{relativeTime(c.getValue())}</span>,
  }),
  col.accessor('status', {
    header: 'Status',
    filterFn: 'equalsString',
    cell: (c) => <Badge tone={statusTone[c.getValue()]} dot>{statusLabels[c.getValue()]}</Badge>,
  }),
]

const base = {
  'aria-label': 'Service identities',
  data: identities,
  columns,
  getRowId: (r: Identity) => r.id,
  getRowLabel: (r: Identity) => r.name,
}

export const Playground = meta.story({
  args: { ...base, selectable: true, pageSize: 8 },
  argTypes: { data: { control: false }, columns: { control: false } },
})

export const Sorting = meta.story({
  args: { ...base, pageSize: 5 },
  play: async ({ canvas, userEvent }) => {
    const header = canvas.getByRole('columnheader', { name: /Req \/ 24h/ })
    await expect(header).toHaveAttribute('aria-sort', 'none')
    // Numeric columns sort descending first (TanStack's default), so the busiest identity comes first
    await userEvent.click(canvas.getByRole('button', { name: /Req \/ 24h/ }))
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent('mobile-telemetry')
    await userEvent.click(canvas.getByRole('button', { name: /Req \/ 24h/ }))
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
  },
})

export const Selection = meta.story({
  args: { ...base, selectable: true, pageSize: 5 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select billing-sync' }))
    await expect(canvas.getByText('1 selected')).toBeInTheDocument()
    const all = canvas.getByRole('checkbox', { name: 'Select all rows on this page' })
    await expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    await expect(canvas.getByText('5 selected')).toBeInTheDocument()
  },
})

export const Pagination = meta.story({
  args: { ...base, pageSize: 5 },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText(/1–5 of 24/)).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    await expect(canvas.getByText(/6–10 of 24/)).toBeInTheDocument()
  },
})

export const Loading = meta.story({ args: { ...base, isLoading: true, selectable: true } })

export const Empty = meta.story({
  args: {
    ...base,
    data: [],
    emptyState: (
      <EmptyState
        icon={<SearchX />}
        title="No identities match these filters"
        description="Try a different search term or clear the status filter."
        action={<Button size="sm">Clear filters</Button>}
      />
    ),
  },
})

/** A complete composition: toolbar filters feeding `globalFilter` and `columnFilters`. */
export const WithToolbar = meta.story({
  name: 'With filter toolbar',
  render: function Render() {
    const [query, setQuery] = useState('')
    const [status, setStatus] = useState<string>('any')
    const columnFilters = useMemo(() => (status === 'any' ? [] : [{ id: 'status', value: status }]), [status])
    return (
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <SearchField aria-label="Filter identities" placeholder="Filter by name or owner" value={query} onChange={setQuery} className="w-72" size="sm" />
          <Select aria-label="Status" inlineLabel="Status" size="sm" value={status} onChange={(k) => setStatus(String(k))} className="w-40">
            <SelectItem id="any">Any</SelectItem>
            <SelectItem id="active">Active</SelectItem>
            <SelectItem id="expiring">Expiring</SelectItem>
            <SelectItem id="disabled">Disabled</SelectItem>
            <SelectItem id="revoked">Revoked</SelectItem>
          </Select>
        </div>
        <DataTable {...base} selectable pageSize={8} globalFilter={query} columnFilters={columnFilters}
          emptyState={<EmptyState icon={<SearchX />} title="No matching identities" description="Try a different search." />}
        />
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Filter identities' }), 'deploy')
    await expect(canvas.getByText(/1–1 of 1/)).toBeInTheDocument()
    await expect(canvas.getByText('deploy-runner')).toBeInTheDocument()
  },
})

export const Dark = meta.story({ args: { ...base, selectable: true, pageSize: 6 }, globals: { theme: 'dark' } })
