import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Switch } from './Switch'

/** An immediate on/off setting. The label describes the *on* state. */
const meta = preview.meta({
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { children: 'Hide revoked identities', onChange: fn() },
  argTypes: { labelPosition: { control: 'inline-radio', options: ['start', 'end'] } },
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const sw = canvas.getByRole('switch', { name: 'Hide revoked identities' })
    await userEvent.click(sw)
    await expect(sw).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledWith(true)
  },
})

export const States = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Switch>Off</Switch>
      <Switch defaultSelected>On</Switch>
      <Switch isDisabled>Disabled</Switch>
      <Switch isDisabled defaultSelected>Disabled on</Switch>
    </div>
  ),
})

export const StatesDark = meta.story({ ...States.input, globals: { theme: 'dark' } })

/** Settings-list layout: label first, control aligned to the end. */
export const SettingsList = meta.story({
  render: () => (
    <div className="w-96 divide-y divide-line rounded-lg border border-line bg-surface">
      {[
        ['Require approval for write scopes', 'A second admin approves before access is granted.', true],
        ['Auto-revoke after 90 days unused', 'Credentials not used for 90 days are revoked.', false],
        ['Email owners before expiry', 'Sent 7 days and 1 day before a credential expires.', true],
      ].map(([label, desc, on]) => (
        <Switch key={label as string} labelPosition="start" description={desc as string} defaultSelected={on as boolean} className="p-3">
          {label as string}
        </Switch>
      ))}
    </div>
  ),
})
