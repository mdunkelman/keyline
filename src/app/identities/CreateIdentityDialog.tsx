import { useState } from 'react'
import { Form } from 'react-aria-components'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { Select, SelectItem } from '../../components/Select'
import { TextField } from '../../components/TextField'
import { toast } from '../../components/Toast'
import type { Environment, IdentityType } from '../data/identities'
import { navigate, paths } from '../router'
import { useStore } from '../store'
import { ownerTeams } from './shared'

const NAME_PATTERN = /^[a-z][a-z0-9-]{2,39}$/

/**
 * Form validation pattern:
 * - Native constraints (isRequired) + custom `validate` run on submit, not while typing.
 * - Errors render under each field and are linked via aria-describedby;
 *   React Aria focuses the first invalid field.
 * - Server errors (simulated) appear in a live Alert, and the form stays filled.
 */
export function CreateIdentityDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { identities, createIdentity } = useStore()
  const [pending, setPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setPending(true)
    setServerError(null)
    try {
      const created = await createIdentity({
        name: data.name,
        type: data.type as IdentityType,
        owner: data.owner,
        environment: data.environment as Environment,
        description: data.purpose,
        expiresInDays: data.lifetime === 'never' ? null : Number(data.lifetime),
      })
      onOpenChange(false)
      toast({ title: `${created.name} created`, description: 'Next, grant the scopes it needs.', tone: 'success' })
      navigate(paths.identity(created.id, 'scopes'))
    } catch (err) {
      setServerError((err as Error).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => !pending && onOpenChange(open)}
      isDismissable={false}
      title="New identity"
      description="Give each agent, service or integration its own identity so its access can be scoped, audited and revoked."
      footer={
        <>
          <p className="mr-auto hidden text-xs text-fg-muted sm:block">New identities start with no scopes.</p>
          <Button variant="ghost" onPress={() => onOpenChange(false)} isDisabled={pending}>Cancel</Button>
          {/* Lives in the dialog footer, outside <form>; the `form` attribute links it to the form. */}
          <Button variant="primary" type="submit" form="create-identity" isPending={pending}>Create identity</Button>
        </>
      }
    >
      <Form id="create-identity" onSubmit={onSubmit} className="flex flex-col gap-4 pb-1">
        {serverError && (
          <Alert live tone="danger" title="Couldn't create identity">
            {serverError}
          </Alert>
        )}
        <TextField
          name="name"
          label="Name"
          isRequired
          autoFocus
          mono
          placeholder="e.g. release-agent"
          description="Lowercase letters, numbers and dashes. Appears in audit logs."
          validate={(v) =>
            !v
              ? null
              : !NAME_PATTERN.test(v)
                ? 'Use 3–40 lowercase letters, numbers or dashes, starting with a letter.'
                : identities.some((i) => i.name === v)
                  ? `An identity named "${v}" already exists.`
                  : null
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select name="type" label="Type" isRequired placeholder="Choose a type">
            <SelectItem id="agent" description="An AI system acting on your behalf">Agent</SelectItem>
            <SelectItem id="service" description="A workload or pipeline">Service account</SelectItem>
            <SelectItem id="apikey" description="A static key for an integration">API key</SelectItem>
          </Select>
          <Select name="owner" label="Owning team" isRequired placeholder="Choose a team">
            {ownerTeams.map((t) => <SelectItem key={t} id={t}>{t}</SelectItem>)}
          </Select>
          <Select name="environment" label="Environment" defaultValue="production">
            <SelectItem id="production">Production</SelectItem>
            <SelectItem id="staging">Staging</SelectItem>
          </Select>
          <Select name="lifetime" label="Credential lifetime" defaultValue="90" description="Shorter is safer. Owners are emailed before expiry.">
            <SelectItem id="30">30 days</SelectItem>
            <SelectItem id="90">90 days</SelectItem>
            <SelectItem id="365">1 year</SelectItem>
            <SelectItem id="never">Never expires</SelectItem>
          </Select>
        </div>
        <TextField name="purpose" label="Purpose" multiline rows={2} placeholder="What does it do, and who relies on it?" />
      </Form>
    </Dialog>
  )
}
