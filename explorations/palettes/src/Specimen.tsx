import { createColumnHelper, type RowSelectionState } from '@tanstack/react-table'
import { KeyRound, MoreHorizontal, Plus, RotateCw, ShieldOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { identities, statusLabels, typeLabels, type Identity, type IdentityStatus } from '../../../src/app/data/identities'
import { relativeTime } from '../../../src/app/data/format'
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  DataTable,
  IconButton,
  Kbd,
  Select,
  SelectItem,
  Switch,
  Tab,
  TabList,
  Tabs,
  TextField,
  type BadgeTone,
} from '../../../src/components'

/**
 * Every color-bearing state of the core components on one board, composed
 * from the real Keyline components (no copies), so a palette is judged on
 * exactly what ships.
 */
const statusTone: Record<IdentityStatus, BadgeTone> = {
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
  col.accessor('type', { header: 'Type', cell: (c) => <span className="text-fg-muted">{typeLabels[c.getValue()]}</span> }),
  col.accessor('owner', { header: 'Owner', cell: (c) => <span className="text-fg-muted">{c.getValue()}</span> }),
  col.accessor('lastUsedAt', {
    header: 'Last used',
    cell: (c) => <span className="text-fg-muted">{relativeTime(c.getValue())}</span>,
  }),
  col.accessor('status', {
    header: 'Status',
    cell: (c) => (
      <Badge tone={statusTone[c.getValue()]} dot>
        {statusLabels[c.getValue()]}
      </Badge>
    ),
  }),
]

// A mix of statuses, so brand and every status color appear together.
const rows = ['release-agent', 'billing-sync', 'deploy-runner', 'partner-webhooks', 'legacy-export']
  .map((name) => identities.find((i) => i.name === name))
  .filter((i): i is Identity => Boolean(i))
const fallbackRows = identities.slice(0, 5)

function Panel({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-line bg-surface p-5 shadow-xs ${className}`}>
      <h2 className="mb-4 font-mono text-2xs tracking-label text-fg-subtle uppercase">{title}</h2>
      {children}
    </section>
  )
}

export function Specimen() {
  const data = rows.length >= 4 ? rows : fallbackRows
  const [selection, setSelection] = useState<RowSelectionState>({ [data[0].id]: true, [data[2].id]: true })

  return (
    <main className="min-h-screen bg-canvas px-10 py-9 text-fg">
      <header className="mb-7 flex items-end justify-between">
        <div>
          <p className="font-mono text-2xs tracking-label text-fg-subtle uppercase">Components</p>
          <h1 className="text-2xl font-semibold tracking-tight">Core components</h1>
        </div>
        <p className="text-sm text-fg-muted">
          Real Keyline components; only the color tokens change. <Kbd>Tab</Kbd> to see live focus rings.
        </p>
      </header>

      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-5">
        <Panel title="Actions">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" iconStart={<Plus />}>
              New identity
            </Button>
            <Button variant="secondary" iconStart={<RotateCw />}>
              Rotate credential
            </Button>
            <Button variant="ghost">View audit log</Button>
            <Button variant="danger" iconStart={<ShieldOff />}>
              Revoke
            </Button>
            <IconButton aria-label="More actions" variant="secondary" icon={<MoreHorizontal />} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {/* Static copy of the focus-visible style (the real one appears on keyboard focus). */}
            <Button variant="primary" className="focus-outline">
              Focused
            </Button>
            <Button variant="secondary" className="focus-outline">
              Focused
            </Button>
            <Button variant="primary" isPending>
              Saving
            </Button>
            <Button variant="primary" isDisabled>
              Disabled
            </Button>
            <Button variant="primary" size="sm">
              Small
            </Button>
          </div>
        </Panel>

        <Panel title="Badges · brand next to status">
          <div className="flex flex-wrap gap-2">
            <Badge tone="accent">Recommended</Badge>
            <Badge>Agent</Badge>
            <Badge tone="success" dot>
              Active
            </Badge>
            <Badge tone="warning" dot>
              Expires in 6d
            </Badge>
            <Badge tone="danger" dot>
              Revoked
            </Badge>
            <Badge tone="info">Staging</Badge>
            <Badge mono>repo:write</Badge>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
            <Button variant="primary" size="sm">
              Approve
            </Button>
            <Badge tone="warning" dot>
              Expiring
            </Badge>
            <span className="text-sm text-fg-muted">Primary action beside a warning: the pair must never be confused.</span>
          </div>
        </Panel>

        <Panel title="Form controls">
          <div className="grid grid-cols-2 gap-x-5 gap-y-4">
            <TextField label="Identity name" defaultValue="release-agent" mono description="Appears in audit logs." />
            <TextField
              label="Owning team"
              defaultValue="Platform team"
              isInvalid
              errorMessage="Choose a team from the directory."
            />
            <Select label="Environment" defaultSelectedKey="production">
              <SelectItem id="production">Production</SelectItem>
              <SelectItem id="staging">Staging</SelectItem>
            </Select>
            <TextField label="Search" placeholder="Filter by name, owner or status" prefix={<KeyRound />} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5">
            <Switch defaultSelected>Require approval for deploys</Switch>
            <Switch>Allow token export</Switch>
            <Checkbox defaultSelected>Notify owners before expiry</Checkbox>
            <Checkbox isIndeterminate>Select all scopes</Checkbox>
          </div>
        </Panel>

        <Panel title="Alerts">
          <div className="flex flex-col gap-3">
            <Alert tone="warning" title="4 credentials expire within 7 days">
              Rotate them before they stop authenticating.
            </Alert>
            <Alert tone="danger" title="deploy-runner was revoked">
              Pipelines using it will fail until a new identity is issued.
            </Alert>
            <Alert tone="info" title="Scopes changed">
              release-agent gained deploy:staging.
            </Alert>
            <Alert tone="success" title="Credential rotated">
              billing-sync has a new secret.
            </Alert>
          </div>
        </Panel>

        <Panel title="Tabs and table · selection" className="col-span-2">
          <Tabs defaultSelectedKey="all">
            <TabList aria-label="Identity types" className="mb-4">
              <Tab id="all" count={24}>
                All
              </Tab>
              <Tab id="agents" count={10}>
                Agents
              </Tab>
              <Tab id="services" count={7}>
                Service accounts
              </Tab>
              <Tab id="keys" count={7}>
                API keys
              </Tab>
            </TabList>
          </Tabs>
          <DataTable
            aria-label="Identities"
            data={data}
            columns={columns}
            getRowId={(r) => r.id}
            getRowLabel={(r) => r.name}
            selectable
            rowSelection={selection}
            onRowSelectionChange={setSelection}
            initialSorting={[{ id: 'lastUsedAt', desc: true }]}
          />
        </Panel>
      </div>
    </main>
  )
}
