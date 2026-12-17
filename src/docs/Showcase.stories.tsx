import { createColumnHelper, type RowSelectionState } from '@tanstack/react-table'
import { Bot, Filter, KeyRound, MoreHorizontal, Plus, Search, Server } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import preview from '../../.storybook/preview'
import { identities, statusLabels, typeLabels, type Identity } from '../app/data/identities'
import { LogoMark } from '../app/layout/Logo'
import {
  Badge,
  Button,
  DataTable,
  Select,
  SelectItem,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  type BadgeTone,
} from '../components'
import { IconButton } from '../components/Button/IconButton'
import { cn } from '../lib/cn'

/**
 * A composed overview of Keyline made only from shipped components and tokens.
 * Used as the case-study hero, so the image shows the real system rather than a mock-up.
 */
const meta = preview.meta({
  title: 'Foundations/Showcase',
  parameters: { layout: 'fullscreen' },
})

const statusTone: Record<Identity['status'], BadgeTone> = {
  active: 'success',
  expiring: 'warning',
  disabled: 'neutral',
  revoked: 'danger',
}
const typeIcon = { agent: Bot, service: Server, apikey: KeyRound }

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
  col.accessor('type', {
    header: 'Type',
    cell: (c) => {
      const Icon = typeIcon[c.getValue()]
      return (
        <span className="inline-flex items-center gap-1.5 text-fg-muted">
          <Icon className="size-3.5" strokeWidth={1.75} aria-hidden />
          {typeLabels[c.getValue()]}
        </span>
      )
    },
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

const rows = ['release-agent', 'deploy-runner', 'partner-webhooks']
  .map((name) => identities.find((i) => i.name === name))
  .filter((i): i is Identity => Boolean(i))

const swatches: [string, string][] = [
  ['accent', 'bg-accent'],
  ['fg-muted', 'bg-fg-muted'],
  ['line-strong', 'bg-line-strong'],
  ['surface', 'bg-surface'],
  ['success', 'bg-success-solid'],
  ['warning', 'bg-warning-solid'],
  ['danger', 'bg-danger-solid'],
  ['info', 'bg-info-solid'],
]

function Cell({ className, children }: { className?: string; children?: ReactNode }) {
  return <div className={cn('flex items-center border-line/60', className)}>{children}</div>
}

function Hero() {
  const [selection, setSelection] = useState<RowSelectionState>({ [rows[0]?.id ?? '']: true })
  return (
    <div className="grid h-[760px] w-[1600px] grid-cols-[560px_1fr] grid-rows-[72px_1fr_120px] bg-surface text-fg">
      {/* Top rule row */}
      <Cell className="border-r border-b" />
      <Cell className="border-b" />

      {/* Identity column */}
      <Cell className="flex-col items-start justify-center gap-12 border-r px-16">
        <div className="flex flex-col gap-5">
          <span className="font-mono text-xs font-medium tracking-[0.3em] text-fg-muted uppercase">Design system</span>
          <div className="flex items-center gap-4">
            <LogoMark className="size-14" />
            <span className="text-[88px] leading-none font-semibold tracking-[-0.04em]">Keyline</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-[88px] leading-none font-medium tracking-[-0.03em]">Aa</span>
          <span className="h-16 w-px bg-line-strong" />
          <div className="flex flex-col gap-1 font-mono text-xl text-fg">
            <span className="font-sans">Geist</span>
            <span>Geist Mono</span>
          </div>
        </div>
        <div className="flex gap-2.5">
          {swatches.map(([name, cls]) => (
            <span key={name} title={name} className={cn('size-11 rounded-md border border-line', cls)} />
          ))}
        </div>
      </Cell>

      {/* Component column */}
      <Cell className="flex-col items-stretch justify-center gap-8 px-14">
        <div className="flex items-center justify-between gap-6">
          <Tabs defaultSelectedKey="overview" className="w-[420px]">
            <TabList aria-label="Identity sections">
              <Tab id="overview">Overview</Tab>
              <Tab id="scopes" count={3}>
                Scopes
              </Tab>
              <Tab id="activity">Activity</Tab>
            </TabList>
            <TabPanel id="overview" className="hidden" />
            <TabPanel id="scopes" className="hidden" />
            <TabPanel id="activity" className="hidden" />
          </Tabs>
          <div className="flex items-center gap-6">
            <Switch defaultSelected>Auto-rotate</Switch>
            <Badge tone="success" dot>
              Active
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-[400px_1fr] items-start gap-6">
          <div className="flex flex-col rounded-xl border border-line bg-surface-raised shadow-lg">
            <div className="flex flex-col gap-1 px-5 pt-5 pb-3">
              <span className="text-lg font-semibold">New identity</span>
              <span className="text-sm text-fg-muted">Give each agent its own scoped, auditable credential.</span>
            </div>
            <div className="flex flex-col gap-4 px-5 pb-5">
              <TextField label="Name" defaultValue="release-agent" mono />
              <Select label="Type" defaultSelectedKey="agent">
                <SelectItem id="agent">Agent</SelectItem>
                <SelectItem id="service">Service account</SelectItem>
                <SelectItem id="apikey">API key</SelectItem>
              </Select>
            </div>
            <div className="flex justify-end gap-2 rounded-b-xl border-t border-line bg-surface-sunken px-5 py-3">
              <Button variant="secondary">Cancel</Button>
              <Button variant="primary">Create identity</Button>
            </div>
          </div>
          <div data-theme="dark" className="rounded-xl bg-canvas p-3 text-fg shadow-lg">
            <DataTable
              data={rows}
              columns={columns}
              getRowId={(r) => r.id}
              getRowLabel={(r) => r.name}
              selectable
              rowSelection={selection}
              onRowSelectionChange={setSelection}
              aria-label="Service identities"
            />
          </div>
        </div>
      </Cell>

      {/* Bottom row */}
      <Cell className="border-t border-r px-16">
        <span className="font-mono text-xs text-fg-muted">Tokens · React · Storybook · Figma</span>
      </Cell>
      <Cell className="justify-between gap-6 border-t px-14">
        <div className="flex gap-2">
          <Button variant="primary" size="lg" iconStart={<Plus />}>
            Primary
          </Button>
          <Button variant="secondary" size="lg">
            Secondary
          </Button>
          <Button variant="ghost" size="lg">
            Ghost
          </Button>
          <Button variant="danger" size="lg">
            Danger
          </Button>
        </div>
        <div className="flex gap-2">
          <IconButton aria-label="Add" variant="secondary" size="lg" icon={<Plus />} />
          <IconButton aria-label="Search" variant="secondary" size="lg" icon={<Search />} />
          <IconButton aria-label="Filter" variant="secondary" size="lg" icon={<Filter />} />
          <IconButton aria-label="More actions" variant="secondary" size="lg" icon={<MoreHorizontal />} />
        </div>
      </Cell>
    </div>
  )
}

export const CaseStudyHero = meta.story({ render: () => <Hero /> })
