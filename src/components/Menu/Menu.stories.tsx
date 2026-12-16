import { Copy, Eye, MoreHorizontal, Pause, RotateCw, Trash2 } from 'lucide-react'
import { expect, fn, mocked, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button, IconButton } from '../Button'
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from './Menu'

/**
 * A dropdown menu of actions. Use it for secondary actions on an object (row menus, "More"
 * buttons). Don't use it for navigation or for choosing a form value; use a Select for that.
 */
const meta = preview.meta({
  title: 'Components/DropdownMenu',
  component: Menu,
  tags: ['autodocs'],
  args: { onAction: fn() },
  decorators: [(Story) => <div className="flex h-72 justify-center"><Story /></div>],
  render: (args) => (
    <MenuTrigger>
      <IconButton aria-label="Actions for billing-sync" variant="secondary" icon={<MoreHorizontal />} />
      <Menu {...args}>
        <MenuItem id="view" icon={<Eye />}>View details</MenuItem>
        <MenuItem id="copy" icon={<Copy />} shortcut="⌘C">Copy ID</MenuItem>
        <MenuItem id="rotate" icon={<RotateCw />}>Rotate credential</MenuItem>
        <MenuItem id="disable" icon={<Pause />}>Disable</MenuItem>
        <MenuSeparator />
        <MenuItem id="revoke" icon={<Trash2 />} isDanger>Revoke…</MenuItem>
      </Menu>
    </MenuTrigger>
  ),
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Actions for billing-sync' })
    await userEvent.click(trigger)
    const menu = await screen.findByRole('menu')
    await waitFor(() => expect(menu).toBeVisible())
    await userEvent.click(screen.getByRole('menuitem', { name: /Rotate credential/ }))
    await expect(args.onAction).toHaveBeenCalledOnce()
    await expect(mocked(args.onAction!).mock.calls[0][0]).toBe('rotate')
    await waitFor(() => expect(trigger).toHaveFocus())
  },
})

export const KeyboardNavigation = meta.story({
  name: 'Keyboard navigation',
  play: async ({ userEvent, args }) => {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await screen.findByRole('menu')
    // Typeahead: "r" jumps to "Rotate credential"
    await userEvent.keyboard('r')
    await expect(screen.getByRole('menuitem', { name: /Rotate credential/ })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect(mocked(args.onAction!).mock.calls[0][0]).toBe('disable')
  },
})

export const SectionsAndSelection = meta.story({
  name: 'Sections & selection',
  render: (args) => (
    <MenuTrigger defaultOpen>
      <Button>View options</Button>
      <Menu {...args} placement="bottom start">
        <MenuSection title="Density" selectionMode="single" defaultSelectedKeys={['compact']}>
          <MenuItem id="compact">Compact</MenuItem>
          <MenuItem id="comfortable">Comfortable</MenuItem>
        </MenuSection>
        <MenuSection title="Columns" selectionMode="multiple" defaultSelectedKeys={['owner', 'scopes']}>
          <MenuItem id="owner">Owner</MenuItem>
          <MenuItem id="scopes">Scopes</MenuItem>
          <MenuItem id="requests">Requests (24h)</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  ),
})

export const OpenDark = meta.story({
  globals: { theme: 'dark' },
  render: (args) => (
    <MenuTrigger defaultOpen>
      <Button>Actions</Button>
      <Menu {...args}>
        <MenuItem id="view" icon={<Eye />}>View details</MenuItem>
        <MenuItem id="rotate" icon={<RotateCw />}>Rotate credential</MenuItem>
        <MenuSeparator />
        <MenuItem id="revoke" icon={<Trash2 />} isDanger>Revoke…</MenuItem>
      </Menu>
    </MenuTrigger>
  ),
})
