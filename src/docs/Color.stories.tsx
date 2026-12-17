import preview from '../../.storybook/preview'
import { cn } from '../lib/cn'
import { PageHeader, Section, useCssVar } from './TokenTools'

const meta = preview.meta({ title: 'Foundations/Color', parameters: { layout: 'fullscreen' } })

function Swatch({ token, usage, theme, className }: { token: string; usage: string; theme: string; className?: string }) {
  const [ref, value] = useCssVar(`--color-${token}`, [theme])
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className="flex items-center gap-3">
      <span className={cn('size-10 shrink-0 rounded-md border border-line', className)} style={{ background: `var(--color-${token})` }} />
      <div className="flex min-w-0 flex-col">
        <code className="font-mono text-xs text-fg">{token}</code>
        <span className="truncate text-xs text-fg-muted">{usage}</span>
        <span className="font-mono text-2xs text-fg-subtle">{value}</span>
      </div>
    </div>
  )
}

const groups: { title: string; description: string; tokens: [string, string][] }[] = [
  {
    title: 'Surfaces',
    description: 'Layers from back to front. Elevation comes mostly from surface steps and lines, and less from shadow.',
    tokens: [
      ['canvas', 'App background'],
      ['surface', 'Cards, tables, panels'],
      ['surface-sunken', 'Table headers and footers, dialog footers, wells (matches canvas in light)'],
      ['surface-raised', 'Popovers, menus, dialogs'],
      ['surface-hover', 'Hovered menu items and ghost buttons'],
      ['row-hover', 'Hovered table rows: one step, so selection stays stronger'],
      ['surface-pressed', 'Pressed state, tracks'],
      ['field', 'Input backgrounds'],
      ['inverse', 'Tooltips'],
    ],
  },
  {
    title: 'Foreground',
    description: 'Text and icons. fg-muted passes WCAG AA (4.5:1) on every surface; fg-subtle is for icons and placeholders only.',
    tokens: [
      ['fg', 'Primary text'],
      ['fg-muted', 'Secondary text, labels'],
      ['fg-subtle', 'Icons, placeholders'],
      ['fg-disabled', 'Disabled text'],
    ],
  },
  {
    title: 'Lines',
    description: 'Borders and dividers in three strengths.',
    tokens: [
      ['line', 'Dividers, card borders'],
      ['line-strong', 'Popover borders'],
      ['line-input', 'Input and control borders (3:1 against surface)'],
    ],
  },
  {
    title: 'Accent (Monochrome Ink)',
    description:
      'The brand signal: primary actions, selection, active tab and focus. Selected rows pair accent-subtle with a 2px leading accent rule, so selection never relies on a fill alone. Ink has no hue, so status colors are the only hues in the product. Values come from the brand layer (brand.css), so another accent can replace it without touching components.',
    tokens: [
      ['accent', 'Primary button, selected checkbox'],
      ['accent-hover', 'Hover'],
      ['on-accent', 'Label on an accent fill'],
      ['accent-subtle', 'Selected rows and the bulk-action bar'],
      ['accent-subtle-hover', 'Hovered selected row'],
      ['accent-text', 'Accent-colored text that passes contrast'],
      ['focus', 'Focus ring (ink in light, near-white in dark)'],
    ],
  },
]

const status = ['success', 'warning', 'danger', 'info', 'neutral'] as const

export const Tokens = meta.story({
  render: (_, { globals }) => {
    const theme = (globals.theme as string) ?? 'light'
    return (
      <div className="flex flex-col gap-10 p-10">
        <PageHeader eyebrow="Foundations" title="Color">
          Three layers. <strong className="font-medium text-fg">Primitive</strong> ramps (gray, ink, orange, red, green, blue)
          hold raw values. A small <strong className="font-medium text-fg">brand</strong> layer picks the accent and focus
          colors for each theme. <strong className="font-medium text-fg">Semantic</strong> tokens name a purpose and point at a
          primitive or the brand layer, and the dark theme re-points them. Components only use semantic tokens, and Tailwind's
          default palette is disabled so raw colors can't be used by accident. Toggle the theme in the toolbar.
        </PageHeader>
        {groups.map((g) => (
          <Section key={g.title} title={g.title} description={g.description}>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
              {g.tokens.map(([t, u]) => <Swatch key={t} token={t} usage={u} theme={theme} />)}
            </div>
          </Section>
        ))}
        <Section
          title="Status"
          description="Each status has a subtle background, a line, text that passes AA on its background, and a solid fill. With an ink accent, these are the only hues in the interface, so status always stands out from interactive elements."
        >
          <div className="grid grid-cols-5 gap-3">
            {status.map((s) => (
              <div key={s} className={`flex flex-col gap-2 rounded-lg border p-3 bg-${s}-subtle border-${s}-line`}>
                <span className={`text-sm font-medium text-${s}-text`}>{s}</span>
                <div className="flex gap-1">
                  {['subtle', 'line', 'text', s === 'neutral' ? null : 'solid'].filter(Boolean).map((k) => (
                    <span key={k} title={`${s}-${k}`} className="h-5 flex-1 rounded-xs border border-line" style={{ background: `var(--color-${s}-${k})` }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
        <Section
          title="Primitive ramps"
          description="Raw values, never referenced by components. Two ramps are neutral and four carry meaning: the whole palette, with each hue given one job."
        >
          <div className="flex flex-col gap-2">
            {(
              [
                ['gray', 'Neutral'],
                ['ink', 'Accent'],
                ['green', 'Success'],
                ['orange', 'Warning'],
                ['red', 'Danger'],
                ['blue', 'Info'],
              ] as const
            ).map(([ramp, job]) => (
              <div key={ramp} className="flex items-center gap-3">
                <div className="flex w-24 shrink-0 flex-col">
                  <span className="text-xs font-medium text-fg">{job}</span>
                  <code className="font-mono text-2xs text-fg-muted">{ramp}</code>
                </div>
                <div className="flex flex-1 overflow-hidden rounded-md border border-line">
                  {(ramp === 'gray'
                    ? [0, 25, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800, 850, 900, 925, 950, 1000]
                    : ramp === 'ink'
                      ? [25, 50, 100, 200, 300, 400, 550, 700, 850, 900, 950, 1000]
                      : [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
                  ).map((step) => (
                    <span key={step} title={`--kl-${ramp}-${step}`} className="h-8 flex-1" style={{ background: `var(--kl-${ramp}-${step})` }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    )
  },
})
