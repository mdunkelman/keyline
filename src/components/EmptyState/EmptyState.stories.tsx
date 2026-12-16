import { Bot, Plus, ServerCrash } from 'lucide-react'
import preview from '../../../.storybook/preview'
import { Button } from '../Button'
import { EmptyState } from './EmptyState'

/**
 * Explains an empty view and offers the next step. Write different copy for "nothing yet"
 * (first use), "nothing matches" (filters) and "couldn't load" (errors).
 */
const meta = preview.meta({
  title: 'Components/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    icon: <Bot />,
    title: 'No agents yet',
    description: 'Agents are AI systems that act on your behalf. Give each one its own identity so its access can be scoped, audited and revoked.',
    action: <Button variant="primary" iconStart={<Plus />}>Create agent identity</Button>,
  },
  argTypes: { icon: { control: false }, action: { control: false } },
  decorators: [(Story) => <div className="max-w-xl rounded-lg border border-line bg-surface"><Story /></div>],
})

export const FirstUse = meta.story({})

export const LoadError = meta.story({
  args: {
    icon: <ServerCrash />,
    title: "Couldn't load audit events",
    description: "The audit service didn't respond in time. Nothing was changed.",
    action: <Button>Try again</Button>,
  },
})
