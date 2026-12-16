import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Tab, TabList, TabPanel, Tabs } from './Tabs'

/**
 * Tabs switch between views of the same object. Use them for peer
 * views, not for sequential steps. Arrow keys move between tabs,
 * and Tab moves into the panel.
 */
const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  render: (args) => (
    <Tabs {...args} className="w-[560px]">
      <TabList aria-label="Identity sections">
        <Tab id="overview">Overview</Tab>
        <Tab id="scopes" count={3}>Scopes</Tab>
        <Tab id="credentials" count={2}>Credentials</Tab>
        <Tab id="activity">Activity</Tab>
        <Tab id="settings" isDisabled>Settings</Tab>
      </TabList>
      <TabPanel id="overview"><p className="text-fg-muted">Summary of the identity, its owner and its usage.</p></TabPanel>
      <TabPanel id="scopes"><p className="text-fg-muted">Scopes granted to this identity.</p></TabPanel>
      <TabPanel id="credentials"><p className="text-fg-muted">Secrets and keys, with rotation history.</p></TabPanel>
      <TabPanel id="activity"><p className="text-fg-muted">Recent audit events.</p></TabPanel>
      <TabPanel id="settings" />
    </Tabs>
  ),
})

export const Playground = meta.story({})

export const KeyboardNavigation = meta.story({
  name: 'Keyboard navigation',
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    const scopes = canvas.getByRole('tab', { name: /Scopes/ })
    await expect(scopes).toHaveFocus()
    await expect(scopes).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Scopes granted')
    // Disabled tabs are skipped; End jumps to the last enabled tab
    await userEvent.keyboard('{End}')
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveFocus()
  },
})

export const Dark = meta.story({ globals: { theme: 'dark' }, args: { defaultSelectedKey: 'scopes' } })
