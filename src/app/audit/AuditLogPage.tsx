import { createColumnHelper } from '@tanstack/react-table'
import { Bot, Download, ScrollText, ServerCrash, User } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { DataTable } from '../../components/DataTable'
import { EmptyState } from '../../components/EmptyState'
import { Select, SelectItem } from '../../components/Select'
import { SearchField } from '../../components/TextField'
import { toast } from '../../components/Toast'
import { relativeTime } from '../data/format'
import type { AuditEvent } from '../data/identities'
import { PageHeader } from '../layout/PageHeader'
import { useInitialLoad, useStore } from '../store'

const col = createColumnHelper<AuditEvent>()

export function AuditLogPage() {
  const { audit } = useStore()
  const load = useInitialLoad('audit')
  const [query, setQuery] = useState('')
  const [outcome, setOutcome] = useState('any')

  const columns = useMemo(
    () => [
      col.accessor('at', {
        header: 'Time',
        enableGlobalFilter: false,
        meta: { width: '8rem' },
        cell: (c) => <span className="text-fg-muted">{relativeTime(c.getValue())}</span>,
      }),
      col.accessor('actor', {
        header: 'Actor',
        cell: (c) => (
          <span className="inline-flex items-center gap-2">
            {c.row.original.actorKind === 'human' ? (
              <User aria-label="Person" className="size-3.5 text-fg-subtle" />
            ) : (
              <Bot aria-label="Identity" className="size-3.5 text-fg-subtle" />
            )}
            <span className={c.row.original.actorKind === 'identity' ? 'font-mono text-xs' : undefined}>{c.getValue()}</span>
          </span>
        ),
      }),
      col.accessor('action', { header: 'Action', cell: (c) => <code className="font-mono text-xs">{c.getValue()}</code> }),
      col.accessor('target', { header: 'Target', cell: (c) => <span className="text-fg-muted">{c.getValue()}</span> }),
      col.accessor('ip', { header: 'Source IP', enableSorting: false, cell: (c) => <code className="font-mono text-xs text-fg-muted">{c.getValue()}</code> }),
      col.accessor('outcome', {
        header: 'Outcome',
        filterFn: 'equalsString',
        cell: (c) => <Badge tone={c.getValue() === 'success' ? 'success' : 'danger'} dot>{c.getValue() === 'success' ? 'Allowed' : 'Denied'}</Badge>,
      }),
    ],
    [],
  )

  const filters = useMemo(() => (outcome === 'any' ? [] : [{ id: 'outcome', value: outcome }]), [outcome])
  const denied = audit.filter((e) => e.outcome === 'denied').length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Access"
        title="Audit log"
        description="Every authentication decision and administrative change in this workspace. Retained for 400 days."
        actions={<Button iconStart={<Download />} onPress={() => toast({ title: 'Export started', description: "You'll get an email when the CSV is ready." })}>Export CSV</Button>}
      />
      <div className="flex flex-wrap items-center gap-2">
        <SearchField aria-label="Filter events" placeholder="Filter by actor, action or target" size="sm" value={query} onChange={setQuery} className="w-full sm:w-80" />
        <Select aria-label="Outcome" inlineLabel="Outcome" size="sm" value={outcome} onChange={(k) => setOutcome(String(k))} className="w-44">
          <SelectItem id="any">Any</SelectItem>
          <SelectItem id="success">Allowed</SelectItem>
          <SelectItem id="denied">Denied</SelectItem>
        </Select>
        {load.status === 'ready' && denied > 0 && (
          <span className="ml-auto text-xs text-fg-muted">
            <span className="font-medium text-danger-text">{denied} denied</span> in the last 3 days
          </span>
        )}
      </div>
      <DataTable
        aria-label="Audit events"
        data={load.status === 'ready' ? audit : []}
        columns={columns}
        getRowId={(e) => e.id}
        globalFilter={query}
        columnFilters={filters}
        initialSorting={[{ id: 'at', desc: true }]}
        pageSize={10}
        isLoading={load.status === 'loading'}
        emptyState={
          load.status === 'error' ? (
            <EmptyState icon={<ServerCrash />} title="Couldn't load audit events" description={`${load.error} Your data is safe.`} action={<Button onPress={load.retry}>Try again</Button>} />
          ) : audit.length === 0 ? (
            <EmptyState icon={<ScrollText />} title="No events yet" description="Events appear here as identities authenticate and admins make changes." />
          ) : (
            <EmptyState title="No events match these filters" action={<Button size="sm" onPress={() => { setQuery(''); setOutcome('any') }}>Clear filters</Button>} />
          )
        }
      />
    </div>
  )
}
