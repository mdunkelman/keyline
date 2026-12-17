import { createColumnHelper, type RowSelectionState } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { identities, statusLabels, type Identity } from '../app/data/identities'
import { Alert, Badge, Button, DataTable, Switch, Tab, TabList, TabPanel, Tabs, type BadgeTone } from '../components'
import { cn } from '../lib/cn'
import './brand-variants.css'

/**
 * The accents from the palette study, applied to real components by swapping only
 * the brand layer (`--kl-brand-*`). Status colors and every other token stay put.
 * Monochrome Ink is the shipped default; the others are docs-only variants.
 */
const meta = preview.meta({
  title: 'Foundations/Accent switcher',
  parameters: { layout: 'fullscreen' },
})

const brands = [
  { id: 'ink', name: 'Ink' },
  { id: 'indigo', name: 'Indigo' },
  { id: 'cobalt', name: 'Cobalt' },
  { id: 'iris', name: 'Iris' },
  { id: 'spruce', name: 'Spruce' },
  { id: 'amber', name: 'Amber' },
] as const
type BrandId = (typeof brands)[number]['id']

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
  col.accessor('owner', { header: 'Owner' }),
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

function Switcher() {
  const [brand, setBrand] = useState<BrandId>('ink')
  const [selection, setSelection] = useState<RowSelectionState>({ [rows[0]?.id ?? '']: true })
  return (
    <div className="flex min-h-screen flex-col gap-4 bg-canvas p-4 text-fg sm:p-6">
      <div role="group" aria-label="Accent" className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-2xs tracking-wider text-fg-muted uppercase">Accent</span>
        {brands.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={brand === b.id}
            onClick={() => setBrand(b.id)}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-md border px-2.5 text-sm transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              brand === b.id
                ? 'border-fg bg-surface font-medium text-fg'
                : 'border-line-strong bg-surface text-fg-muted hover:bg-surface-hover hover:text-fg',
            )}
          >
            <span data-brand={b.id} className="size-3.5 rounded-full border border-line bg-accent" aria-hidden />
            {b.name}
          </button>
        ))}
      </div>

      <div
        data-brand={brand}
        data-testid="panel"
        className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-2xs tracking-wider text-fg-muted uppercase">Access</span>
            <span className="text-xl font-semibold">Service identities</span>
          </div>
          <div className="flex items-center gap-4">
            <Switch defaultSelected>Auto-rotate</Switch>
            <Button variant="primary" iconStart={<Plus />}>
              New identity
            </Button>
          </div>
        </div>
        <Alert tone="warning" title="2 credentials expire within 7 days">
          Status colors don't change with the accent.
        </Alert>
        <Tabs defaultSelectedKey="all">
          <TabList aria-label="Identity type">
            <Tab id="all" count={22}>
              All
            </Tab>
            <Tab id="agents" count={10}>
              Agents
            </Tab>
            <Tab id="services">Service accounts</Tab>
          </TabList>
          <TabPanel id="all" className="pt-3">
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
          </TabPanel>
          <TabPanel id="agents" />
          <TabPanel id="services" />
        </Tabs>
      </div>
    </div>
  )
}

// No play function here: the case study embeds this story, and a play
// function's clicks would move focus into the iframe and scroll the host page.
export const AccentSwitcher = meta.story({
  name: 'Accent switcher',
  render: () => <Switcher />,
})

export const AccentSwitcherInteraction = meta.story({
  name: 'Accent switcher (interaction test)',
  render: () => <Switcher />,
  play: async ({ canvas, userEvent }) => {
    const indigo = canvas.getByRole('button', { name: 'Indigo' })
    await userEvent.click(indigo)
    await expect(indigo).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-brand', 'indigo')
    await userEvent.click(canvas.getByRole('button', { name: 'Ink' }))
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-brand', 'ink')
  },
})

export const AccentSwitcherDark = meta.story({
  name: 'Accent switcher (dark)',
  globals: { theme: 'dark' },
  render: () => <Switcher />,
})
