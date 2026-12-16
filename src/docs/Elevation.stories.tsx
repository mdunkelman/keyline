import preview from '../../.storybook/preview'
import { PageHeader, Section } from './TokenTools'

const meta = preview.meta({ title: 'Foundations/Elevation', parameters: { layout: 'fullscreen' } })

const shadows = [
  ['xs', 'Subtle lift: switch thumbs, icon tiles'],
  ['sm', 'Raised cards (rare)'],
  ['md', 'Popovers, menus, tooltips'],
  ['lg', 'Dialogs'],
  ['control', 'Inset highlight on filled buttons (tactile)'],
]

export const Scale = meta.story({
  render: () => (
    <div className="flex flex-col gap-10 p-10">
      <PageHeader eyebrow="Foundations" title="Elevation">
        Elevation comes mostly from surface color and lines. Shadows are reserved for things that float above the page. In
        dark mode, shadows get deeper and gain a faint outer ring, because a plain shadow barely shows on near-black.
      </PageHeader>
      <Section title="Shadows">
        <div className="flex flex-wrap gap-8">
          {shadows.map(([t, use]) => (
            <div key={t} className="flex w-44 flex-col gap-3">
              <span className={`h-24 rounded-lg bg-surface-raised ${t === 'control' ? 'bg-accent' : ''}`} style={{ boxShadow: `var(--shadow-${t})` }} />
              <code className="font-mono text-xs">shadow-{t}</code>
              <span className="text-xs text-fg-muted">{use}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  ),
})
