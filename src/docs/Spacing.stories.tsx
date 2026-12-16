import preview from '../../.storybook/preview'
import { Settings } from 'lucide-react'
import { PageHeader, Section } from './TokenTools'

const icons = [
  ['size-3', '12px', 'Sort indicators'],
  ['size-3.5', '14px', 'Small controls, inline meta'],
  ['size-4', '16px', 'Default controls, menus, nav'],
  ['size-5', '20px', 'Empty states'],
] as const

const meta = preview.meta({ title: 'Foundations/Spacing & radius', parameters: { layout: 'fullscreen' } })

const spacing = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16]
const radii = [
  ['xs', '3px', 'Checkboxes, kbd, tags'],
  ['sm', '4px', 'Badges, chips, menu and list items'],
  ['md', '6px', 'Buttons, inputs, fields'],
  ['lg', '8px', 'Cards, tables, popovers'],
  ['xl', '12px', 'Dialogs'],
  ['full', '9999px', 'Switches, avatars'],
]
const controls = [
  ['h-7', '28px', 'Small controls, dense toolbars'],
  ['h-8', '32px', 'Default control height'],
  ['h-10', '40px', 'Large: touch-first or marketing'],
  ['h-11', '44px', 'Table rows'],
]

export const Scale = meta.story({
  render: () => (
    <div className="flex flex-col gap-10 p-10">
      <PageHeader eyebrow="Foundations" title="Spacing, sizing & radius">
        A 4px base grid, using Tailwind's spacing scale (1 unit = 4px). Density comes mainly from control heights: 32px by
        default, 28px in toolbars. Radii stay small and get larger with component size.
      </PageHeader>
      <Section title="Spacing">
        <div className="flex flex-col gap-2">
          {spacing.map((s) => (
            <div key={s} className="flex items-center gap-4">
              <code className="w-16 font-mono text-xs text-fg-muted">{s}</code>
              <span className="w-12 font-mono text-2xs text-fg-subtle">{s * 4}px</span>
              <span className="h-3 rounded-xs bg-accent" style={{ width: s * 4 }} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Control heights">
        <div className="flex items-end gap-4">
          {controls.map(([cls, px, use]) => (
            <div key={cls} className="flex flex-col items-start gap-2">
              <span className={`${cls} flex w-36 items-center rounded-md border border-line-input bg-surface px-3 text-xs`}>{px}</span>
              <code className="font-mono text-xs">{cls}</code>
              <span className="w-36 text-xs text-fg-muted">{use}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Icons" description="Lucide icons at a 1.75 stroke, sized by context. Nested corners are concentric: an item inside a padded container uses the container radius minus the padding (8px popover, 4px padding, 4px items).">
        <div className="flex flex-wrap gap-6">
          {icons.map(([cls, px, use]) => (
            <div key={cls} className="flex w-40 flex-col gap-2">
              <span className="flex size-10 items-center justify-center rounded-md border border-line bg-surface text-fg">
                <Settings aria-hidden className={cls} />
              </span>
              <code className="font-mono text-xs">{cls}</code>
              <span className="text-xs text-fg-muted">{px} · {use}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Radius">
        <div className="flex flex-wrap gap-6">
          {radii.map(([t, px, use]) => (
            <div key={t} className="flex w-32 flex-col gap-2">
              <span className="size-16 border border-line-strong bg-surface" style={{ borderRadius: `var(--radius-${t})` }} />
              <code className="font-mono text-xs">rounded-{t}</code>
              <span className="text-xs text-fg-muted">{px} · {use}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  ),
})
