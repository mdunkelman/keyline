import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Breadcrumb, Breadcrumbs } from './Breadcrumbs'

/** Shows the current location in a hierarchy. The last crumb is the current page. */
const meta = preview.meta({
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  tags: ['autodocs'],
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumb href="#">Northwind</Breadcrumb>
      <Breadcrumb href="#">Identities</Breadcrumb>
      <Breadcrumb>billing-sync</Breadcrumb>
    </Breadcrumbs>
  ),
})

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumbs' })).toBeInTheDocument()
    await expect(canvas.getByText('billing-sync')).toHaveAttribute('aria-current', 'page')
  },
})
