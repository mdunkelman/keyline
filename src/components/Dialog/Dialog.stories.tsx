import { Form } from 'react-aria-components'
import { expect, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Select, SelectItem } from '../Select'
import { TextField } from '../TextField'
import { Dialog, DialogTrigger } from './Dialog'

/**
 * Modal dialogs interrupt the current task, so use them sparingly: for focused
 * creation flows and for confirming destructive actions.
 *
 * **Behavior provided by React Aria:** focus moves into the dialog and is trapped,
 * Escape closes it, focus returns to the trigger, the background is hidden from
 * assistive technology (`aria-modal`), and page scroll is locked.
 */
const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: { title: 'Rotate credential', description: 'Issue a new secret for billing-sync.' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, footer: { control: false }, children: { control: false } },
})

export const Playground = meta.story({

  render: (args) => (
    <DialogTrigger>
      <Button>Rotate credential</Button>
      <Dialog
        {...args}
        footer={(close) => (
          <>
            <Button variant="ghost" onPress={close}>Cancel</Button>
            <Button variant="primary" onPress={close}>Rotate now</Button>
          </>
        )}
      >
        <p className="text-sm text-fg-muted">
          The current secret stays valid for <strong className="font-medium text-fg">24 hours</strong> so running jobs can switch
          over. Update the secret wherever billing-sync is deployed.
        </p>
      </Dialog>
    </DialogTrigger>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Rotate credential' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Rotate credential' })
    await waitFor(() => expect(dialog).toBeVisible())
    // Focus moves into the dialog
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    // ...and returns to the trigger
    await expect(trigger).toHaveFocus()
  },
})

/**
 * Destructive confirmation: `role="alertdialog"`, no click-outside dismiss,
 * and the consequence stated plainly. The danger button names the action
 * ("Revoke"), not a generic "OK".
 */
export const DestructiveConfirmation = meta.story({
  args: { title: 'Revoke legacy-etl?', description: undefined },
  render: (args) => (
    <DialogTrigger>
      <Button variant="danger">Revoke…</Button>
      <Dialog
        {...args}
        role="alertdialog"
        size="sm"
        hideCloseButton
        footer={(close) => (
          <>
            <Button variant="ghost" onPress={close} autoFocus>Cancel</Button>
            <Button variant="danger" onPress={close}>Revoke identity</Button>
          </>
        )}
      >
        <p className="text-sm text-fg-muted">
          Requests using this identity will fail immediately. This can't be undone. You'd need to create a new identity and
          redeploy its consumers.
        </p>
      </Dialog>
    </DialogTrigger>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Revoke…' }))
    const dialog = await screen.findByRole('alertdialog')
    await expect(dialog).toHaveAccessibleName('Revoke legacy-etl?')
    // Safe default: Cancel has initial focus
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus())
  },
})

/** A creation flow in a dialog, with validation on submit. */
export const WithForm = meta.story({
  args: { title: 'New identity', description: 'Create a service account, agent or API key.' },
  render: (args) => (
    <DialogTrigger defaultOpen>
      <Button variant="primary">New identity</Button>
      <Dialog {...args}>
        {(close) => (
          <Form
            className="flex flex-col gap-4 pb-3"
            onSubmit={(e) => {
              e.preventDefault()
              close()
            }}
          >
            <TextField label="Name" name="name" isRequired placeholder="e.g. release-agent" mono />
            <Select label="Type" name="type" isRequired placeholder="Choose a type">
              <SelectItem id="agent">Agent</SelectItem>
              <SelectItem id="service">Service account</SelectItem>
              <SelectItem id="apikey">API key</SelectItem>
            </Select>
            <TextField label="Purpose" name="purpose" multiline />
            <Alert tone="info">New identities start with no scopes. Grant access after creating it.</Alert>
            <div className="-mx-5 mt-2 -mb-5 flex justify-end gap-2 border-t border-line bg-surface-sunken px-5 py-3">
              <Button variant="ghost" onPress={close}>Cancel</Button>
              <Button variant="primary" type="submit">Create identity</Button>
            </div>
          </Form>
        )}
      </Dialog>
    </DialogTrigger>
  ),
  parameters: { layout: 'fullscreen' },
})

export const WithFormDark = meta.story({ ...WithForm.input, globals: { theme: 'dark' } })
