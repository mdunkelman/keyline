import { createColumnHelper, type RowSelectionState } from '@tanstack/react-table'
import { Plus, SearchX, ServerCrash, ShieldCheck, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-aria-components'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { DataTable } from '../../components/DataTable'
import { EmptyState } from '../../components/EmptyState'
import { Select, SelectItem } from '../../components/Select'
import { Tab, TabList, TabPanel, Tabs } from '../../components/Tabs'
import { SearchField } from '../../components/TextField'
import { daysUntil, relativeTime } from '../data/format'
import { sensitiveScopes, type Identity } from '../data/identities'
import { PageHeader } from '../layout/PageHeader'
import { paths } from '../router'
import { useInitialLoad, useStore } from '../store'
import { CreateIdentityDialog } from './CreateIdentityDialog'
import { IdentityActions } from './IdentityActions'
import { RevokeDialog } from './RevokeDialog'
import { ScopeList, StatusBadge, TypeLabel } from './shared'

const col = createColumnHelper<Identity>()

function initialStatusFilter() {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  return q.get('status') ?? 'any'
}

export function IdentitiesPage() {
  const { identities } = useStore()
  const load = useInitialLoad('identities')
  const [type, setType] = useState<string>('all')
  const [status, setStatus] = useState<string>(initialStatusFilter)
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<RowSelectionState>({})
  const [createOpen, setCreateOpen] = useState(false)
  const [revokeTargets, setRevokeTargets] = useState<Identity[]>([])

  const columns = useMemo(
    () => [
      col.accessor('name', {
        header: 'Identity',
        cell: (c) => (
          <div className="flex flex-col">
            <Link
              href={paths.identity(c.row.original.id)}
              className="w-fit rounded-xs font-medium text-fg outline-none data-[hovered]:underline data-[hovered]:underline-offset-2 data-[focus-visible]:focus-outline"
            >
              {c.getValue()}
            </Link>
            <span className="font-mono text-2xs text-fg-muted">{c.row.original.id}</span>
          </div>
        ),
      }),
      col.accessor('type', { header: 'Type', filterFn: 'equalsString', cell: (c) => <TypeLabel type={c.getValue()} /> }),
      col.accessor('owner', { header: 'Owner', cell: (c) => <span className="text-fg-muted">{c.getValue()}</span> }),
      col.accessor('scopes', { header: 'Scopes', enableSorting: false, enableGlobalFilter: false, cell: (c) => <ScopeList scopes={c.getValue()} /> }),
      col.accessor('lastUsedAt', {
        header: 'Last used',
        sortUndefined: 'last',
        enableGlobalFilter: false,
        cell: (c) => <span className="text-fg-muted">{relativeTime(c.getValue())}</span>,
      }),
      col.accessor('expiresAt', {
        header: 'Expires',
        enableGlobalFilter: false,
        sortingFn: (a, b) => (a.original.expiresAt ?? Infinity) - (b.original.expiresAt ?? Infinity),
        cell: (c) => {
          const days = daysUntil(c.getValue())
          if (c.row.original.status === 'revoked') return <span className="text-fg-muted">—</span>
          if (days === null) return <span className="text-fg-muted">Never</span>
          return <span className={days <= 7 ? 'font-medium text-warning-text' : 'text-fg-muted'}>{relativeTime(c.getValue())}</span>
        },
      }),
      col.accessor('status', { header: 'Status', filterFn: 'equalsString', cell: (c) => <StatusBadge identity={c.row.original} /> }),
      col.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        meta: { align: 'end', width: '3rem' },
        cell: (c) => <IdentityActions identity={c.row.original} onRevoke={(i) => setRevokeTargets([i])} />,
      }),
    ],
    [],
  )

  const columnFilters = useMemo(
    () => [
      ...(type === 'all' ? [] : [{ id: 'type', value: type }]),
      ...(status === 'any' ? [] : [{ id: 'status', value: status }]),
    ],
    [type, status],
  )

  const counts = useMemo(() => {
    const by = (t: string) => identities.filter((i) => i.type === t).length
    return { all: identities.length, agent: by('agent'), service: by('service'), apikey: by('apikey') }
  }, [identities])

  const expiringSoon = identities.filter((i) => i.status !== 'revoked' && (daysUntil(i.expiresAt) ?? Infinity) <= 7)
  const selected = identities.filter((i) => selection[i.id])
  const filtersActive = query !== '' || status !== 'any' || type !== 'all'
  const clearFilters = () => {
    setQuery('')
    setStatus('any')
    setType('all')
  }

  const stats = [
    { label: 'Identities', value: identities.filter((i) => i.status !== 'revoked').length, hint: 'excluding revoked' },
    { label: 'Agents', value: identities.filter((i) => i.type === 'agent' && i.status !== 'revoked').length, hint: 'AI systems with access' },
    { label: 'Sensitive scopes', value: identities.filter((i) => i.status === 'active' && i.scopes.some((s) => sensitiveScopes.has(s))).length, hint: 'can write or deploy' },
    { label: 'Expiring ≤ 7 days', value: expiringSoon.length, hint: 'need rotation', warn: expiringSoon.length > 0 },
  ]

  let emptyState
  if (load.status === 'error') {
    emptyState = (
      <EmptyState
        icon={<ServerCrash />}
        title="Couldn't load identities"
        description={`${load.error} Nothing was changed.`}
        action={<Button onPress={load.retry}>Try again</Button>}
      />
    )
  } else if (identities.length === 0) {
    emptyState = (
      <EmptyState
        icon={<ShieldCheck />}
        title="No identities yet"
        description="Give each AI agent, service and integration its own identity, so its access can be scoped, audited and revoked on its own."
        action={<Button variant="primary" iconStart={<Plus />} onPress={() => setCreateOpen(true)}>Create first identity</Button>}
      />
    )
  } else {
    emptyState = (
      <EmptyState
        icon={<SearchX />}
        title="No identities match these filters"
        description="Try a different search, or clear filters to see every identity."
        action={<Button size="sm" onPress={clearFilters}>Clear filters</Button>}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Access"
        title="Service identities"
        description="Non-human identities with access to the Northwind production workspace: AI agents, service accounts and API keys."
        actions={
          <Button variant="primary" iconStart={<Plus />} onPress={() => setCreateOpen(true)}>New identity</Button>
        }
      />

      <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col gap-1 px-4 py-3 ${i > 0 ? 'border-line lg:border-l' : ''} ${i % 2 === 1 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''}`}>
            <dt className="font-mono text-2xs uppercase tracking-label text-fg-muted">{s.label}</dt>
            <dd className="flex items-baseline gap-2">
              <span className={`text-2xl font-semibold tabular-nums tracking-tight ${s.warn ? 'text-warning-text' : ''}`}>
                {load.status === 'loading' ? '–' : s.value}
              </span>
              <span className="text-xs text-fg-muted">{s.hint}</span>
            </dd>
          </div>
        ))}
      </dl>

      {load.status === 'ready' && expiringSoon.length > 0 && status !== 'expiring' && (
        <Alert
          tone="warning"
          title={`${expiringSoon.length} credentials expire within 7 days`}
          actions={<Button size="sm" onPress={() => setStatus('expiring')}>Review</Button>}
        >
          {expiringSoon.slice(0, 3).map((i) => i.name).join(', ')}
          {expiringSoon.length > 3 ? ` and ${expiringSoon.length - 3} more` : ''} will stop authenticating unless rotated.
        </Alert>
      )}

      <Tabs selectedKey={type} onSelectionChange={(k) => setType(String(k))}>
        <TabList aria-label="Identity type">
          <Tab id="all" count={counts.all}>All</Tab>
          <Tab id="agent" count={counts.agent}>Agents</Tab>
          <Tab id="service" count={counts.service}>Service accounts</Tab>
          <Tab id="apikey" count={counts.apikey}>API keys</Tab>
        </TabList>
        {/* Tabs filter one shared view: a single panel keyed to the selected tab keeps aria-controls valid. */}
        <TabPanel id={type} className="flex flex-col gap-3 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {selected.length > 0 ? (
            <div className="flex h-8 flex-1 items-center gap-2 rounded-md border border-accent-line bg-accent-subtle pr-1 pl-3 text-sm">
              <span className="font-medium">{selected.length} selected</span>
              <span className="flex-1" />
              <Button size="sm" variant="danger" iconStart={<Trash2 />} onPress={() => setRevokeTargets(selected.filter((s) => s.status !== 'revoked'))}
                isDisabled={selected.every((s) => s.status === 'revoked')}>
                Revoke
              </Button>
              <Button size="sm" variant="ghost" iconStart={<X />} onPress={() => setSelection({})}>Clear</Button>
            </div>
          ) : (
            <>
              <SearchField aria-label="Filter identities" placeholder="Filter by name, owner or status" size="sm" value={query} onChange={setQuery} className="w-full sm:w-72" />
              <Select aria-label="Status" inlineLabel="Status" size="sm" value={status} onChange={(k) => setStatus(String(k))} className="w-40">
                <SelectItem id="any">Any</SelectItem>
                <SelectItem id="active">Active</SelectItem>
                <SelectItem id="expiring">Expiring</SelectItem>
                <SelectItem id="disabled">Disabled</SelectItem>
                <SelectItem id="revoked">Revoked</SelectItem>
              </Select>
              {filtersActive && <Button size="sm" variant="ghost" onPress={clearFilters}>Reset</Button>}
            </>
          )}
        </div>

        <DataTable
          aria-label="Service identities"
          data={load.status === 'ready' ? identities : []}
          columns={columns}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          selectable
          rowSelection={selection}
          onRowSelectionChange={setSelection}
          globalFilter={query}
          columnFilters={columnFilters}
          initialSorting={[{ id: 'lastUsedAt', desc: true }]}
          pageSize={10}
          isLoading={load.status === 'loading'}
          emptyState={emptyState}
        />
        </TabPanel>
      </Tabs>

      <CreateIdentityDialog isOpen={createOpen} onOpenChange={setCreateOpen} />
      <RevokeDialog targets={revokeTargets} onClose={() => setRevokeTargets([])} onDone={() => setSelection({})} />
    </div>
  )
}
