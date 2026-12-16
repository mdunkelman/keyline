import preview from '../../../.storybook/preview'
import { Badge } from './Badge'

/**
 * Status and category labels. Use `dot` for **states** (Active, Expiring) and
 * leave it off for **categories** (Agent, Service account). Use `mono` for machine values.
 */
const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Active', tone: 'success', dot: true },
  argTypes: { tone: { control: 'select', options: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] } },
})

export const Playground = meta.story({})

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Badge tone="success" dot>Active</Badge>
        <Badge tone="warning" dot>Expires in 5d</Badge>
        <Badge tone="danger" dot>Revoked</Badge>
        <Badge tone="neutral" dot>Disabled</Badge>
        <Badge tone="info" dot>Pending review</Badge>
        <Badge tone="accent">New</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>Agent</Badge>
        <Badge>Service account</Badge>
        <Badge mono>repo:write</Badge>
        <Badge mono tone="warning">deploy:production</Badge>
        <Badge mono tone="accent">v4.18.2</Badge>
      </div>
    </div>
  ),
})

export const TonesDark = meta.story({ ...Tones.input, globals: { theme: 'dark' } })

/**
 * The brand accent and the warning orange sit side by side here to check
 * they stay distinguishable. With the ink accent the brand has no hue, so
 * warning is the only orange; the text label always carries the meaning.
 */
export const AccentVsWarning = meta.story({
  name: 'Accent vs. warning',
  render: () => (
    <div className="flex gap-2">
      <Badge tone="accent">Featured</Badge>
      <Badge tone="warning" dot>Expiring</Badge>
    </div>
  ),
})
