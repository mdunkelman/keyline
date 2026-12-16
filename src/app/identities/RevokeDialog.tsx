import { useState } from 'react'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { toast } from '../../components/Toast'
import type { Identity } from '../data/identities'
import { useStore } from '../store'

/**
 * Destructive confirmation for one or many identities. Uses role="alertdialog",
 * puts initial focus on Cancel, and names the consequence and the action plainly.
 */
export function RevokeDialog({ targets, onClose, onDone }: { targets: Identity[]; onClose: () => void; onDone?: () => void }) {
  const { setStatus } = useStore()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const many = targets.length > 1
  const title = many ? `Revoke ${targets.length} identities?` : `Revoke ${targets[0]?.name}?`

  async function confirm() {
    setPending(true)
    setError(null)
    try {
      await setStatus(targets.map((t) => t.id), 'revoked')
      toast({ title: many ? `${targets.length} identities revoked` : `${targets[0].name} revoked`, tone: 'success' })
      onDone?.()
      onClose()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setPending(false)
    }
  }

  return (
      <Dialog
        isOpen={targets.length > 0}
        onOpenChange={(open) => !open && !pending && onClose()}
        role="alertdialog"
        title={title}
        hideCloseButton
        size="sm"
        footer={
          <>
            <Button variant="ghost" onPress={onClose} isDisabled={pending} autoFocus>Cancel</Button>
            <Button variant="danger" onPress={confirm} isPending={pending}>
              {many ? `Revoke ${targets.length} identities` : 'Revoke identity'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-sm text-fg-muted">
          <p>
            Requests using {many ? 'these identities' : 'this identity'} will fail immediately. This can't be undone. To restore
            access, create a new identity and redeploy its consumers.
          </p>
          {many && (
            <ul className="flex flex-wrap gap-1">
              {targets.map((t) => <li key={t.id} className="rounded-xs border border-line px-1.5 font-mono text-xs text-fg">{t.name}</li>)}
            </ul>
          )}
          {error && <Alert live tone="danger" title="Couldn't revoke">{error}</Alert>}
        </div>
      </Dialog>
  )
}
