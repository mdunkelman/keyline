import { createColumnHelper } from '@tanstack/react-table'
import { ArrowLeft, Copy, RotateCw, SearchX, ShieldAlert } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Alert } from '../../components/Alert'
import { Badge } from '../../components/Badge'
import { Button, IconButton } from '../../components/Button'
import { DataTable } from '../../components/DataTable'
import { EmptyState } from '../../components/EmptyState'
import { Skeleton } from '../../components/Skeleton'
import { Switch } from '../../components/Switch'
import { Tab, TabList, TabPanel, Tabs } from '../../components/Tabs'
import { toast } from '../../components/Toast'
import { Tooltip, TooltipTrigger } from '../../components/Tooltip'
import { absoluteDate, compactNumber, daysUntil, relativeTime } from '../data/format'
import { allScopes, sensitiveScopes, typeLabels, type AuditEvent, type Identity } from '../data/identities'
import { PageHeader } from '../layout/PageHeader'
import { navigate, paths } from '../router'
import { useInitialLoad, useStore } from '../store'
import { IdentityActions } from './IdentityActions'
import { RevokeDialog } from './RevokeDialog'
import { StatusBadge, TypeIcon } from './shared'

export function IdentityDetailPage({ id, tab = 'overview' }: { id: string; tab?: string }) {
  const { identities, rotate } = useStore()
  const load = useInitialLoad(`identity:${id}`)
  const identity = identities.find((i) => i.id === id)
  const [revokeTargets, setRevokeTargets] = useState<Identity[]>([])
  const [rotating, setRotating] = useState(false)

  if (load.status === 'loading') return <DetailSkeleton />
  if (!identity) {
    return (
      <div className="rounded-lg border border-line bg-surface">
        <EmptyState
          icon={<SearchX />}
          title="Identity not found"
          description={`No identity with ID ${id} exists in this workspace. It may have been deleted.`}
          action={<Button iconStart={<ArrowLeft />} onPress={() => navigate(paths.identities)}>Back to identities</Button>}
        />
      </div>
    )
  }

  const revoked = identity.status === 'revoked'

  async function onRotate() {
    setRotating(true)
    try {
      await rotate(identity!.id)
      toast({ title: 'Credential rotated', description: 'The previous secret works for 24 more hours.', tone: 'success' })
    } catch (e) {
      toast({ title: "Couldn't rotate credential", description: (e as Error).message, tone: 'danger' })
    } finally {
      setRotating(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <TypeIcon type={identity.type} className="size-3" />
            {typeLabels[identity.type]} · {identity.environment}
          </span>
        }
        title={<span className="font-mono tracking-normal">{identity.name}</span>}
        meta={<StatusBadge identity={identity} />}
        description={identity.description}
        actions={
          <>
            <Button iconStart={<RotateCw />} onPress={onRotate} isPending={rotating} isDisabled={revoked}>Rotate credential</Button>
            <IdentityActions identity={identity} hideView variant="secondary" onRevoke={(i) => setRevokeTargets([i])} />
          </>
        }
      />

      {revoked && (
        <Alert tone="danger" title="This identity is revoked">
          Requests using it are rejected. It's kept here for audit history.
        </Alert>
      )}
      {identity.status === 'expiring' && (
        <Alert tone="warning" title={`Credential expires in ${daysUntil(identity.expiresAt)} days`} actions={<Button size="sm" onPress={onRotate} isPending={rotating}>Rotate now</Button>}>
          After {absoluteDate(identity.expiresAt!)} requests will fail with 401.
        </Alert>
      )}

      <Tabs selectedKey={tab} onSelectionChange={(k) => navigate(paths.identity(identity.id, k === 'overview' ? undefined : String(k)))}>
        <TabList aria-label="Identity sections">
          <Tab id="overview">Overview</Tab>
          <Tab id="scopes" count={identity.scopes.length}>Scopes</Tab>
          <Tab id="activity">Activity</Tab>
        </TabList>
        <TabPanel id="overview"><Overview identity={identity} /></TabPanel>
        <TabPanel id="scopes"><Scopes identity={identity} /></TabPanel>
        <TabPanel id="activity"><Activity identity={identity} /></TabPanel>
      </Tabs>

      <RevokeDialog targets={revokeTargets} onClose={() => setRevokeTargets([])} />
    </div>
  )
}

function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-line bg-surface ${className}`} aria-label={title}>
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold text-fg">{title}</h2>
      <div className="p-4">{children}</div>
    </section>
  )
}

function Overview({ identity }: { identity: Identity }) {
  const sensitive = identity.scopes.filter((s) => sensitiveScopes.has(s))
  const days = daysUntil(identity.expiresAt)
  const rows: [string, ReactNode][] = [
    [
      'Identity ID',
      <span key="id" className="inline-flex items-center gap-1">
        <code className="font-mono text-xs">{identity.id}</code>
        <TooltipTrigger>
          <IconButton
            aria-label="Copy identity ID"
            size="sm"
            icon={<Copy />}
            // Negative margin keeps the 28px button inside the 20px row rhythm.
            className="-my-1"
            onPress={() => {
              void navigator.clipboard?.writeText(identity.id)
              toast({ title: 'Copied identity ID', description: identity.id })
            }}
          />
          <Tooltip>Copy</Tooltip>
        </TooltipTrigger>
      </span>,
    ],
    ['Owner', identity.owner],
    ['Environment', <Badge key="env" mono>{identity.environment}</Badge>],
    ...(identity.runtime ? [['Runtime', identity.runtime] as [string, ReactNode]] : []),
    ['Created', absoluteDate(identity.createdAt)],
    ['Last used', relativeTime(identity.lastUsedAt)],
    [
      'Credential expires',
      identity.expiresAt === null ? (
        <span key="exp" className="inline-flex items-center gap-2">Never <Badge tone="warning">Long-lived</Badge></span>
      ) : (
        <span key="exp" className={days !== null && days <= 7 ? 'font-medium text-warning-text' : undefined}>
          {absoluteDate(identity.expiresAt)} · {relativeTime(identity.expiresAt)}
        </span>
      ),
    ],
  ]
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card title="Details">
        <dl className="grid grid-cols-[minmax(120px,160px)_1fr] gap-x-4 gap-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-fg-muted">{k}</dt>
              <dd className="min-w-0">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex flex-col gap-4">
        <Card title="Usage · last 24h">
          <p className="text-xl font-semibold tabular-nums tracking-tight">{compactNumber(identity.requestsLast24h)}</p>
          <p className="text-xs text-fg-muted">authenticated requests</p>
        </Card>
        <Card title="Access">
          <p className="text-xl font-semibold tabular-nums tracking-tight">{identity.scopes.length}</p>
          <p className="text-xs text-fg-muted">scopes granted{sensitive.length ? `, ${sensitive.length} sensitive` : ''}</p>
          {sensitive.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {sensitive.map((s) => <Badge key={s} mono tone="warning">{s}</Badge>)}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function Scopes({ identity }: { identity: Identity }) {
  const { setScopes } = useStore()
  const [pendingScope, setPendingScope] = useState<string | null>(null)
  const groups = useMemo(() => {
    const map = new Map<string, (typeof allScopes)[number][]>()
    allScopes.forEach((s) => map.set(s.group, [...(map.get(s.group) ?? []), s]))
    return [...map]
  }, [])
  const revoked = identity.status === 'revoked'

  async function toggle(scope: string, on: boolean) {
    setPendingScope(scope)
    const next = on ? [...identity.scopes, scope] : identity.scopes.filter((s) => s !== scope)
    try {
      await setScopes(identity.id, next)
      toast({ title: on ? `Granted ${scope}` : `Removed ${scope}`, description: 'Applies to the next request.', tone: 'success' })
    } catch (e) {
      toast({ title: `Couldn't update ${scope}`, description: (e as Error).message, tone: 'danger' })
    } finally {
      setPendingScope(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert tone="info">
        Grant only what this {typeLabels[identity.type].toLowerCase()} needs. Changes take effect on the next request, and each one is
        recorded in the audit log.
      </Alert>
      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map(([group, scopes]) => (
          <section key={group} aria-label={`${group} scopes`} className="rounded-lg border border-line bg-surface">
            <h2 className="border-b border-line px-4 py-2.5 font-mono text-2xs uppercase tracking-label text-fg-muted">{group}</h2>
            <div className="divide-y divide-line">
              {scopes.map((s) => (
                <Switch
                  key={s.id}
                  labelPosition="start"
                  className="px-4 py-3"
                  isSelected={identity.scopes.includes(s.id)}
                  isDisabled={revoked || pendingScope !== null}
                  onChange={(on) => toggle(s.id, on)}
                  description={s.description}
                >
                  <span className="inline-flex items-center gap-2">
                    <code className="font-mono text-xs">{s.id}</code>
                    {sensitiveScopes.has(s.id) && (
                      <Badge tone="warning">
                        <ShieldAlert aria-hidden className="size-3" />
                        Sensitive
                      </Badge>
                    )}
                  </span>
                </Switch>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

const auditCol = createColumnHelper<AuditEvent>()

function Activity({ identity }: { identity: Identity }) {
  const { audit } = useStore()
  const events = audit.filter((e) => e.actor === identity.name || e.target.includes(identity.name))
  const columns = useMemo(
    () => [
      auditCol.accessor('at', { header: 'Time', cell: (c) => <span className="text-fg-muted">{relativeTime(c.getValue())}</span> }),
      auditCol.accessor('action', { header: 'Action', cell: (c) => <code className="font-mono text-xs">{c.getValue()}</code> }),
      auditCol.accessor('actor', { header: 'Actor', cell: (c) => <span className="text-fg-muted">{c.getValue()}</span> }),
      auditCol.accessor('outcome', {
        header: 'Outcome',
        cell: (c) => <Badge tone={c.getValue() === 'success' ? 'success' : 'danger'} dot>{c.getValue() === 'success' ? 'Allowed' : 'Denied'}</Badge>,
      }),
    ],
    [],
  )
  return (
    <DataTable
      aria-label={`Activity for ${identity.name}`}
      data={events}
      columns={columns}
      getRowId={(e) => e.id}
      initialSorting={[{ id: 'at', desc: true }]}
      emptyState={<EmptyState title="No recent activity" description="Events where this identity is the actor or the target appear here." />}
    />
  )
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading identity" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="w-32" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="w-96" />
      </div>
      <Skeleton className="h-9 w-80" />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
    </div>
  )
}
