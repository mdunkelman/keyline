import { useState } from 'react'
import { Form } from 'react-aria-components'
import { Button } from '../../components/Button'
import { Select, SelectItem } from '../../components/Select'
import { Switch } from '../../components/Switch'
import { TextField } from '../../components/TextField'
import { toast } from '../../components/Toast'
import { PageHeader } from '../layout/PageHeader'
import { useStore, type Theme } from '../store'

export function SettingsPage() {
  const { theme, setTheme, simulateRequest } = useStore()
  const [saving, setSaving] = useState(false)

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader eyebrow="Workspace" title="Settings" description="Policies that apply to every identity in Northwind." />

      <section aria-labelledby="policies" className="rounded-lg border border-line bg-surface">
        <h2 id="policies" className="border-b border-line px-4 py-2.5 font-mono text-2xs uppercase tracking-label text-fg-muted">Access policies</h2>
        <div className="divide-y divide-line">
          {[
            ['Require approval for sensitive scopes', 'A second admin approves before write, deploy or secrets access is granted.', true],
            ['Auto-disable after 90 days unused', "Identities that haven't authenticated in 90 days are disabled. Owners are notified first.", true],
            ['Block long-lived API keys', 'New API keys must expire within one year.', false],
            ['Email owners before credentials expire', 'Sent 7 days and 1 day before expiry.', true],
          ].map(([label, desc, on]) => (
            <Switch
              key={label as string}
              labelPosition="start"
              className="px-4 py-3.5"
              defaultSelected={on as boolean}
              description={desc as string}
              onChange={(v) => toast({ title: `${label as string}: ${v ? 'on' : 'off'}`, tone: 'success' })}
            >
              {label as string}
            </Switch>
          ))}
        </div>
      </section>

      <section aria-labelledby="defaults" className="rounded-lg border border-line bg-surface">
        <h2 id="defaults" className="border-b border-line px-4 py-2.5 font-mono text-2xs uppercase tracking-label text-fg-muted">Defaults</h2>
        <Form
          className="flex flex-col gap-4 p-4"
          onSubmit={async (e) => {
            e.preventDefault()
            setSaving(true)
            try {
              await simulateRequest(() => null)
              toast({ title: 'Defaults saved', tone: 'success' })
            } catch (err) {
              toast({ title: "Couldn't save defaults", description: (err as Error).message, tone: 'danger' })
            } finally {
              setSaving(false)
            }
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Default credential lifetime" defaultValue="90" name="lifetime">
              <SelectItem id="30">30 days</SelectItem>
              <SelectItem id="90">90 days</SelectItem>
              <SelectItem id="365">1 year</SelectItem>
            </Select>
            <TextField
              label="Security contact"
              name="contact"
              type="email"
              defaultValue="security@northwind.dev"
              isRequired
              description="Receives alerts about denied sensitive requests."
            />
          </div>
          <Button type="submit" variant="primary" className="self-start" isPending={saving}>Save defaults</Button>
        </Form>
      </section>

      <section aria-labelledby="appearance" className="rounded-lg border border-line bg-surface">
        <h2 id="appearance" className="border-b border-line px-4 py-2.5 font-mono text-2xs uppercase tracking-label text-fg-muted">Appearance</h2>
        <div className="p-4">
          <Select label="Theme" value={theme} onChange={(k) => setTheme(k as Theme)} className="w-56">
            <SelectItem id="light">Light</SelectItem>
            <SelectItem id="dark">Dark</SelectItem>
          </Select>
        </div>
      </section>
    </div>
  )
}
