import { expect, screen, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview'
import App from './App'

/**
 * The Keyline Console, an example application built only from Keyline
 * components. These stories run full user flows, with axe checks on every screen.
 */
const meta = preview.meta({
  title: 'Example app/Keyline Console',
  component: App,
  parameters: { layout: 'fullscreen' },
  beforeEach: () => {
    window.location.hash = '#/identities'
  },
})

const slow = { timeout: 4000 }

export const Identities = meta.story({
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: 'release-agent' }, slow)).toBeInTheDocument()
  },
})

export const IdentityDetail = meta.story({
  beforeEach: () => {
    window.location.hash = '#/identities/svc_3Lm0a02'
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'billing-sync', level: 1 }, slow)).toBeInTheDocument()
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
  },
})

export const ScopesTab = meta.story({
  beforeEach: () => {
    window.location.hash = '#/identities/svc_3Lm0a02/scopes'
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('switch', { name: /billing:write/ }, slow)).toBeChecked()
  },
})

export const AuditLog = meta.story({
  beforeEach: () => {
    window.location.hash = '#/audit'
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('table', { name: 'Audit events' }, slow)).toBeInTheDocument()
    await waitFor(() => expect(canvas.getAllByText('billing.refund.create').length).toBeGreaterThan(0), slow)
  },
})

export const Settings = meta.story({
  beforeEach: () => {
    window.location.hash = '#/settings'
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Settings', level: 1 })).toBeInTheDocument()
  },
})

/**
 * Create an identity: submit empty, see validation errors and focus moved to
 * the first one, fix them, and land on the new identity's Scopes tab.
 */
export const CreateIdentityFlow = meta.story({
  name: 'Flow: create identity with validation',
  play: async ({ canvas, userEvent }) => {
    await canvas.findByRole('link', { name: 'release-agent' }, slow)
    await userEvent.click(canvas.getByRole('button', { name: 'New identity' }))
    const dialog = await screen.findByRole('dialog', { name: 'New identity' })
    const d = within(dialog)

    // Submit empty: required errors, focus on the first invalid field
    await userEvent.click(d.getByRole('button', { name: 'Create identity' }))
    const name = d.getByRole('textbox', { name: /Name/ })
    await waitFor(() => expect(name).toHaveAttribute('aria-invalid', 'true'))
    await expect(name).toHaveFocus()

    // Invalid format, then a duplicate
    await userEvent.type(name, 'Bad Name')
    await userEvent.click(d.getByRole('button', { name: 'Create identity' }))
    await expect(await d.findByText(/Use 3–40 lowercase letters/)).toBeVisible()
    await userEvent.clear(name)
    await userEvent.type(name, 'billing-sync')
    await userEvent.click(d.getByRole('button', { name: 'Create identity' }))
    await expect(await d.findByText(/already exists/)).toBeVisible()

    // Fix everything
    await userEvent.clear(name)
    await userEvent.type(name, 'invoice-agent')
    await userEvent.click(d.getByRole('button', { name: /Choose a type/ }))
    await userEvent.click(await screen.findByRole('option', { name: /^Agent/ }))
    await userEvent.click(d.getByRole('button', { name: /Owning team/ }))
    await userEvent.click(await screen.findByRole('option', { name: 'Finance Eng' }))
    await userEvent.click(d.getByRole('button', { name: 'Create identity' }))

    // Lands on the new identity's scopes, with a confirmation toast
    await expect(await canvas.findByRole('heading', { name: 'invoice-agent', level: 1 }, slow)).toBeInTheDocument()
    await expect(canvas.getByRole('tab', { name: /Scopes/ })).toHaveAttribute('aria-selected', 'true')
    await expect(await screen.findByText('invoice-agent created')).toBeInTheDocument()
  },
})

/** Revoke from the row menu: alertdialog with Cancel focused, then confirm. */
export const RevokeFlow = meta.story({
  name: 'Flow: revoke from row menu',
  play: async ({ canvas, userEvent }) => {
    await canvas.findByRole('link', { name: 'release-agent' }, slow)
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for deploy-runner' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: /Revoke/ }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Revoke deploy-runner?' })
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus())
    await userEvent.click(within(dialog).getByRole('button', { name: 'Revoke identity' }))
    await expect(await screen.findByText('deploy-runner revoked', undefined, slow)).toBeInTheDocument()
    const row = canvas.getByRole('link', { name: 'deploy-runner' }).closest('tr')!
    await expect(within(row).getByText('Revoked')).toBeInTheDocument()
  },
})
