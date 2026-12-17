import { Download, MoreHorizontal, Plus, RotateCw, Settings, Trash2 } from 'lucide-react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Tooltip, TooltipTrigger } from '../Tooltip'
import { Button } from './Button'
import { IconButton } from './IconButton'

/**
 * Buttons trigger actions. Keyline has four emphasis levels:
 *
 * - **Primary**: the single most important action in a view. Solid ink fill (the accent), inverse text.
 * - **Secondary**: the default for most actions.
 * - **Ghost**: low-emphasis actions in dense areas such as toolbars and table rows.
 * - **Danger**: destructive actions, usually inside a confirmation dialog.
 */
const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Save changes', onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    isPending: { control: 'boolean' },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
})

export const Playground = meta.story({
  args: { variant: 'primary' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
})

export const Variants = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} variant="primary">Primary</Button>
      <Button {...args} variant="secondary">Secondary</Button>
      <Button {...args} variant="ghost">Ghost</Button>
      <Button {...args} variant="danger">Danger</Button>
    </div>
  ),
})

export const Sizes = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="sm">Small · 28</Button>
      <Button {...args} size="md">Medium · 32</Button>
      <Button {...args} size="lg">Large · 40</Button>
    </div>
  ),
})

export const WithIcons = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} variant="primary" iconStart={<Plus />}>New identity</Button>
      <Button {...args} iconStart={<Download />}>Export CSV</Button>
      <Button {...args} variant="ghost" iconStart={<RotateCw />}>Rotate</Button>
      <Button {...args} variant="danger" iconStart={<Trash2 />}>Revoke</Button>
    </div>
  ),
})

/** Every variant across disabled and pending states. */
export const States = meta.story({
  render: (args) => (
    <div className="grid w-fit grid-cols-[auto_repeat(3,max-content)] items-center gap-x-6 gap-y-3 text-xs text-fg-muted">
      <span />
      <span className="font-mono uppercase tracking-label">Default</span>
      <span className="font-mono uppercase tracking-label">Disabled</span>
      <span className="font-mono uppercase tracking-label">Pending</span>
      {(['primary', 'secondary', 'ghost', 'danger'] as const).map((variant) => (
        <div key={variant} className="contents">
          <span className="font-mono">{variant}</span>
          <Button {...args} variant={variant}>Save</Button>
          <Button {...args} variant={variant} isDisabled>Save</Button>
          <Button {...args} variant={variant} isPending>Save</Button>
        </div>
      ))}
    </div>
  ),
})

export const StatesDark = meta.story({ ...States.input, globals: { theme: 'dark' } })

/**
 * While `isPending`, the button keeps its width, shows a spinner, ignores presses
 * and stays focusable, so keyboard users don't lose their place.
 */
export const Pending = meta.story({
  args: { variant: 'primary', isPending: true, children: 'Rotating key' },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button')
    await userEvent.click(button)
    await expect(args.onPress).not.toHaveBeenCalled()
  },
})

/**
 * Icon-only buttons **must** have an `aria-label`, which the type requires.
 * Pair them with a tooltip that repeats the label for sighted mouse users.
 */
export const IconButtons = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <TooltipTrigger>
        <IconButton aria-label="Settings" icon={<Settings />} />
        <Tooltip>Settings</Tooltip>
      </TooltipTrigger>
      <IconButton aria-label="More actions" icon={<MoreHorizontal />} variant="secondary" />
      <IconButton aria-label="Add" icon={<Plus />} variant="primary" />
      <IconButton aria-label="Delete" icon={<Trash2 />} variant="danger" />
      <IconButton aria-label="Refresh" icon={<RotateCw />} size="sm" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
  },
})

export const KeyboardActivation = meta.story({
  name: 'Keyboard activation',
  args: { variant: 'secondary', children: 'Rotate key' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Rotate key' })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('data-focus-visible', 'true')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onPress).toHaveBeenCalledTimes(2)
  },
})
