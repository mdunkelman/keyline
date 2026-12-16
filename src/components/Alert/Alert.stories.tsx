import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button'
import { Alert } from './Alert'

/**
 * Inline messages about system state. Alerts are persistent and sit in the page
 * flow; for transient confirmations, use a toast. Set `live` only when the
 * alert appears in response to user action, so screen readers announce it.
 */
const meta = preview.meta({
  title: 'Components/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    tone: 'warning',
    title: '2 credentials expire within 7 days',
    children: 'billing-sync and partner-webhooks will stop authenticating unless rotated.',
  },
  argTypes: { tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] }, actions: { control: false } },
  decorators: [(Story) => <div className="max-w-2xl"><Story /></div>],
})

export const Playground = meta.story({})

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Alert tone="info" title="Scopes are evaluated per request">Changes apply to the next API call. Existing sessions aren't interrupted.</Alert>
      <Alert tone="success" title="Key rotated">The previous key keeps working for 24 hours.</Alert>
      <Alert tone="warning" title="2 credentials expire within 7 days" actions={<Button size="sm">Review</Button>}>
        Rotate them to avoid failed requests.
      </Alert>
      <Alert tone="danger" title="Couldn't load audit events">The audit service didn't respond. Your data is safe.</Alert>
      <Alert tone="info">A single-line message without a title.</Alert>
    </div>
  ),
})

export const TonesDark = meta.story({ ...Tones.input, globals: { theme: 'dark' } })

export const Dismissible = meta.story({
  args: { onDismiss: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
  },
})

/** A live alert is announced when it appears (`role="alert"` for danger, `role="status"` otherwise). */
export const LiveRegion = meta.story({
  name: 'Live (announced)',
  render: function Render() {
    const [failed, setFailed] = useState(false)
    return (
      <div className="flex flex-col items-start gap-3">
        <Button onPress={() => setFailed(true)}>Save</Button>
        {failed && (
          <Alert live tone="danger" title="Couldn't save changes">
            The scope <code className="font-mono text-xs">billing:write</code> requires approval.
          </Alert>
        )}
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent("Couldn't save changes")
  },
})
