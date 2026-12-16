import { KeyRound } from 'lucide-react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button'
import { SearchField } from './SearchField'
import { TextField } from './TextField'
import { Form } from 'react-aria-components'

/**
 * A text input with a label, optional description, and validation message.
 * The label is always visible, never a placeholder: placeholders disappear
 * while typing and usually fail contrast requirements.
 */
const meta = preview.meta({
  title: 'Components/TextField',
  component: TextField,
  tags: ['autodocs'],
  args: {
    label: 'Identity name',
    description: 'Lowercase letters, numbers and dashes. Shown in audit logs.',
    placeholder: 'e.g. release-agent',
    onChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    prefix: { control: false },
    suffix: { control: false },
  },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('textbox', { name: 'Identity name' })
    await userEvent.type(input, 'billing-sync')
    await expect(input).toHaveValue('billing-sync')
    await expect(args.onChange).toHaveBeenLastCalledWith('billing-sync')
    await expect(input).toHaveAccessibleDescription(/Lowercase letters/)
  },
})

export const Required = meta.story({ args: { isRequired: true } })

export const Invalid = meta.story({
  args: { isInvalid: true, defaultValue: 'Release Agent', errorMessage: 'Use lowercase letters, numbers and dashes only.' },
})

export const Disabled = meta.story({ args: { isDisabled: true, defaultValue: 'billing-sync' } })

export const ReadOnly = meta.story({
  args: { label: 'Identity ID', isReadOnly: true, defaultValue: 'svc_3Lm0a02', mono: true, description: undefined },
})

export const WithPrefix = meta.story({
  args: { label: 'API key', prefix: <KeyRound />, placeholder: 'kl_live_…', mono: true, description: undefined },
})

export const Multiline = meta.story({
  args: { label: 'Purpose', multiline: true, placeholder: 'What does this identity do, and who relies on it?', description: 'Helps reviewers decide whether access is still needed.' },
})

export const States = meta.story({
  render: () => (
    <div className="flex flex-col gap-5">
      <TextField label="Default" placeholder="Placeholder" />
      <TextField label="Filled" defaultValue="release-agent" />
      <TextField label="Invalid" defaultValue="Release Agent" isInvalid errorMessage="Use lowercase letters, numbers and dashes only." />
      <TextField label="Disabled" defaultValue="billing-sync" isDisabled />
    </div>
  ),
})

export const StatesDark = meta.story({ ...States.input, globals: { theme: 'dark' } })

/**
 * Validation runs on submit (`validationBehavior="native"` is the default in a React Aria Form).
 * Errors are linked to the input with `aria-describedby`, and focus moves to the first invalid field.
 */
export const ValidationOnSubmit = meta.story({
  name: 'Validation on submit',
  render: () => (
    <Form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
      <TextField
        label="Identity name"
        name="name"
        isRequired
        validate={(v) => (v && !/^[a-z0-9-]+$/.test(v) ? 'Use lowercase letters, numbers and dashes only.' : null)}
      />
      <Button type="submit" variant="primary" className="self-start">Create</Button>
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: /Identity name/ })
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveFocus()
    await userEvent.type(input, 'Bad Name')
    await userEvent.click(canvas.getByRole('button', { name: 'Create' }))
    await expect(canvas.getByText('Use lowercase letters, numbers and dashes only.')).toBeVisible()
  },
})

export const Search = meta.story({
  render: () => <SearchField aria-label="Filter identities" placeholder="Filter by name, owner or scope" />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('searchbox', { name: 'Filter identities' })
    await userEvent.type(input, 'deploy')
    await expect(input).toHaveValue('deploy')
    await userEvent.keyboard('{Escape}')
    await expect(input).toHaveValue('')
  },
})
