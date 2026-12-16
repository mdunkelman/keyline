import { expect, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button'
import { ToastRegion, toast } from './Toast'

/**
 * Transient confirmations of something the user just did ("Key rotated").
 * Toasts appear in a labelled landmark region, are announced to screen
 * readers, and pause their timeout while hovered or focused. Errors that
 * need a response belong in an Alert, and those toasts don't auto-dismiss.
 */
const meta = preview.meta({
  title: 'Components/Toast',
  component: ToastRegion,
  tags: ['autodocs'],
  decorators: [(Story) => <div className="h-48"><Story /></div>],
  render: () => (
    <>
      <div className="flex gap-2">
        <Button onPress={() => toast({ title: 'Key rotated', description: 'The previous key works for 24 more hours.', tone: 'success' })}>
          Success
        </Button>
        <Button onPress={() => toast({ title: 'Copied identity ID' })}>Neutral</Button>
        <Button onPress={() => toast({ title: "Couldn't revoke identity", description: 'The request timed out. Try again.', tone: 'danger' })}>
          Error
        </Button>
      </div>
      <ToastRegion />
    </>
  ),
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Success' }))
    const region = await screen.findByRole('region', { name: /notification/i })
    await waitFor(() => expect(region).toHaveTextContent('Key rotated'))
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    await waitFor(() => expect(screen.queryByText('Key rotated')).not.toBeInTheDocument())
  },
})
