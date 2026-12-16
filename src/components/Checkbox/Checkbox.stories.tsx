import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Checkbox } from './Checkbox'

/**
 * Use a checkbox for choices that are applied later, such as on form submit.
 * For settings that take effect immediately, use a Switch.
 */
const meta = preview.meta({
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { children: 'Notify owners before expiry', onChange: fn() },
})

export const Playground = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Notify owners before expiry' })
    await userEvent.click(checkbox)
    await expect(checkbox).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledWith(true)
    await userEvent.keyboard(' ')
    await expect(checkbox).not.toBeChecked()
  },
})

export const WithDescription = meta.story({
  args: { children: 'Require approval', description: 'A second admin must approve new write scopes.' },
})

export const States = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Checkbox>Unchecked</Checkbox>
      <Checkbox defaultSelected>Checked</Checkbox>
      <Checkbox isIndeterminate>Indeterminate</Checkbox>
      <Checkbox isInvalid>Invalid</Checkbox>
      <Checkbox isDisabled>Disabled</Checkbox>
      <Checkbox isDisabled defaultSelected>Disabled checked</Checkbox>
    </div>
  ),
})

export const StatesDark = meta.story({ ...States.input, globals: { theme: 'dark' } })

const scopes = ['repo:read', 'repo:write', 'deploy:staging']

/** Parent checkbox reflecting a group: indeterminate when only some children are checked. */
export const SelectAll = meta.story({
  name: 'Select all (indeterminate)',
  render: function Render() {
    const [selected, setSelected] = useState<string[]>(['repo:read'])
    const all = selected.length === scopes.length
    return (
      <div className="flex flex-col gap-2">
        <Checkbox
          isSelected={all}
          isIndeterminate={!all && selected.length > 0}
          onChange={(v) => setSelected(v ? scopes : [])}
        >
          All source scopes
        </Checkbox>
        <div className="ml-6 flex flex-col gap-2">
          {scopes.map((s) => (
            <Checkbox
              key={s}
              isSelected={selected.includes(s)}
              onChange={(v) => setSelected((prev) => (v ? [...prev, s] : prev.filter((x) => x !== s)))}
            >
              <span className="font-mono text-xs">{s}</span>
            </Checkbox>
          ))}
        </div>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const parent = canvas.getByRole('checkbox', { name: 'All source scopes' })
    await expect(parent).toBePartiallyChecked()
    await userEvent.click(parent)
    for (const s of scopes) await expect(canvas.getByRole('checkbox', { name: s })).toBeChecked()
  },
})
