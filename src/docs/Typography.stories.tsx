import preview from '../../.storybook/preview'
import { PageHeader, Section } from './TokenTools'

const meta = preview.meta({ title: 'Foundations/Typography', parameters: { layout: 'fullscreen' } })

const scale = [
  ['3xl', '32 / 40', 'Display, docs titles', 'font-semibold tracking-tight'],
  ['2xl', '24 / 32', 'Page titles', 'font-semibold tracking-tight'],
  ['xl', '20 / 28', 'Metrics (tabular figures)', 'font-semibold tracking-tight'],
  ['lg', '16 / 24', 'Dialog titles', 'font-semibold'],
  ['md', '14 / 22', 'Reading text, descriptions', ''],
  ['sm', '13 / 20', 'Default UI text: controls, tables', ''],
  ['xs', '12 / 16', 'Metadata, badges, helper text', ''],
  ['2xs', '11 / 16', 'Mono labels, table headers', 'font-mono uppercase tracking-label'],
] as const

// Mono capitals are reserved for data labels; headings and group labels are sentence case.
const roles = [
  ['Page title', '2xl · semibold · tight', 'Service identities', 'text-2xl font-semibold tracking-tight'],
  ['Metric', 'xl · semibold · tabular', '1,284', 'text-xl font-semibold tabular-nums tracking-tight'],
  ['Dialog title', 'lg · semibold', 'New identity', 'text-lg font-semibold'],
  ['Section heading', 'sm · semibold', 'Details', 'text-sm font-semibold'],
  ['Body', 'sm · regular', 'Rotate credentials before they expire.', 'text-sm'],
  ['Group label', 'xs · medium · fg-subtle', 'Access', 'text-xs font-medium text-fg-subtle'],
  ['Data label', '2xs · mono caps · fg-muted', 'Last used', 'font-mono text-2xs uppercase tracking-label text-fg-muted'],
  ['Machine value', 'xs · mono', 'svc_3Lm0a02', 'font-mono text-xs'],
] as const

export const Scale = meta.story({
  render: () => (
    <div className="flex flex-col gap-10 p-10">
      <PageHeader eyebrow="Foundations" title="Typography">
        Geist for interface text and Geist Mono for machine values: IDs, scopes, keys, counts and column headers. The base UI
        size is 13px, which suits dense admin screens. Longer reading text steps up to 14px.
      </PageHeader>
      <Section title="Type scale">
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          {scale.map(([token, metrics, usage, extra]) => (
            <div key={token} className="grid grid-cols-[80px_90px_1fr] items-baseline gap-4 px-4 py-3">
              <code className="font-mono text-xs text-fg-muted">text-{token}</code>
              <span className="font-mono text-2xs text-fg-subtle">{metrics}</span>
              <div className="flex flex-col">
                <span className={`text-${token} ${extra}`}>Rotate credentials before they expire</span>
                <span className="text-xs text-fg-muted">{usage}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Roles" description="Use a role, not a size. Each role maps to one style, so hierarchy stays consistent across screens.">
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          {roles.map(([role, spec, sample, cls]) => (
            <div key={role} className="grid grid-cols-[140px_1fr_1.4fr] items-baseline gap-4 px-4 py-3">
              <span className="text-sm font-medium">{role}</span>
              <code className="font-mono text-xs text-fg-muted">{spec}</code>
              <span className={cls}>{sample}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Pairing in context" description="Mono marks values a person might copy or compare: never prose.">
        <div className="max-w-xl rounded-lg border border-line bg-surface p-5">
          <span className="font-mono text-2xs uppercase tracking-label text-fg-muted">Service account</span>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight">billing-sync</h3>
          <p className="mt-1 text-md text-fg-muted">Nightly reconciliation between Stripe and the ledger.</p>
          <dl className="mt-4 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            <dt className="text-fg-muted">ID</dt><dd className="font-mono text-xs">svc_3Lm0a02</dd>
            <dt className="text-fg-muted">Scopes</dt><dd className="font-mono text-xs">billing:read, billing:write</dd>
            <dt className="text-fg-muted">Requests / 24h</dt><dd className="font-mono text-xs tabular-nums">312</dd>
          </dl>
        </div>
      </Section>
    </div>
  ),
})
