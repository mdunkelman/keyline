import { expect, fn, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Select, SelectItem } from './Select'

/**
 * Choose one option from a short list (roughly 3–15 options).
 * The trigger is a button, and the list is a listbox with typeahead.
 */
const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: 'Environment',
    placeholder: 'Choose environment',
    onChange: fn(),
    children: null,
  },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, children: { control: false } },
  decorators: [(Story) => <div className="w-72"><Story /></div>],
  render: (args) => (
    <Select {...args}>
      <SelectItem id="production" description="Customer-facing. Changes are audited.">Production</SelectItem>
      <SelectItem id="staging" description="Reset nightly.">Staging</SelectItem>
      <SelectItem id="development" isDisabled description="Not available on this plan.">Development</SelectItem>
    </Select>
  ),
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Environment/ }))
    const listbox = await screen.findByRole('listbox')
    await waitFor(() => expect(listbox).toBeVisible())
    await userEvent.click(screen.getByRole('option', { name: /Staging/ }))
    await expect(args.onChange).toHaveBeenCalledWith('staging')
    await expect(canvas.getByRole('button', { name: /Environment/ })).toHaveTextContent('Staging')
  },
})

export const KeyboardSelection = meta.story({
  name: 'Keyboard selection',
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: /Environment/ })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await screen.findByRole('listbox')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(args.onChange).toHaveBeenCalledWith('staging')
  },
})

export const WithValue = meta.story({ args: { defaultValue: 'production', description: 'Where this identity can authenticate.' } })
export const Invalid = meta.story({ args: { isInvalid: true, errorMessage: 'Choose where this identity can authenticate.' } })
export const Disabled = meta.story({ args: { isDisabled: true, defaultValue: 'production' } })

/** Compact filter-bar form: no visible label, an inline prefix, and an `aria-label`. */
export const InlineFilter = meta.story({
  args: { label: undefined, 'aria-label': 'Status', inlineLabel: 'Status', size: 'sm', defaultValue: 'any' },
  decorators: [(Story) => <div className="w-44"><Story /></div>],
  render: (args) => (
    <Select {...args}>
      <SelectItem id="any">Any</SelectItem>
      <SelectItem id="active">Active</SelectItem>
      <SelectItem id="expiring">Expiring</SelectItem>
      <SelectItem id="revoked">Revoked</SelectItem>
    </Select>
  ),
})

export const OpenDark = meta.story({
  args: { defaultOpen: true, defaultValue: 'production' },
  globals: { theme: 'dark' },
  decorators: [(Story) => <div className="h-56"><Story /></div>],
})
