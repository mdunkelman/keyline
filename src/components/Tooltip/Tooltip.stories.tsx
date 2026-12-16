import { Copy, RotateCw } from 'lucide-react'
import { expect, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { IconButton } from '../Button'
import { Tooltip, TooltipTrigger } from './Tooltip'

/**
 * A short label shown on hover and on keyboard focus. Use tooltips to name
 * icon-only buttons or to reveal truncated text. Never put essential
 * information or interactive content in a tooltip.
 */
const meta = preview.meta({
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: { children: 'Copy identity ID' },
  argTypes: { placement: { control: 'select', options: ['top', 'bottom', 'start', 'end'] } },
  decorators: [(Story) => <div className="flex h-24 items-center justify-center"><Story /></div>],
  render: (args) => (
    <TooltipTrigger>
      <IconButton aria-label="Copy identity ID" variant="secondary" icon={<Copy />} />
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
})

export const Playground = meta.story({})

/** Keyboard focus shows the tooltip immediately; Escape hides it. */
export const OnFocus = meta.story({
  name: 'Shows on keyboard focus',
  play: async ({ userEvent }) => {
    await userEvent.tab()
    const tip = await screen.findByRole('tooltip')
    await expect(tip).toHaveTextContent('Copy identity ID')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
  },
})

export const Placements = meta.story({
  render: () => (
    <div className="flex gap-8">
      {(['top', 'bottom', 'start', 'end'] as const).map((p) => (
        <TooltipTrigger key={p} defaultOpen>
          <IconButton aria-label={`Rotate (${p})`} variant="secondary" icon={<RotateCw />} />
          <Tooltip placement={p}>{p}</Tooltip>
        </TooltipTrigger>
      ))}
    </div>
  ),
  decorators: [(Story) => <div className="flex h-40 items-center justify-center"><Story /></div>],
})
