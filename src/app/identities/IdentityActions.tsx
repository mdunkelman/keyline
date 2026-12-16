import { Copy, Eye, MoreHorizontal, Pause, Play, RotateCw, Trash2 } from 'lucide-react'
import { IconButton } from '../../components/Button'
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from '../../components/Menu'
import { toast } from '../../components/Toast'
import type { Identity } from '../data/identities'
import { navigate, paths } from '../router'
import { useStore } from '../store'

/** Row-level action menu, shared by the table and the detail page. */
export function IdentityActions({
  identity,
  onRevoke,
  hideView,
  variant = 'ghost',
}: {
  identity: Identity
  onRevoke: (identity: Identity) => void
  hideView?: boolean
  variant?: 'ghost' | 'secondary'
}) {
  const { rotate, setStatus } = useStore()
  const revoked = identity.status === 'revoked'

  async function run(action: () => Promise<void>, success: string, description?: string) {
    try {
      await action()
      toast({ title: success, description, tone: 'success' })
    } catch (e) {
      toast({ title: 'Action failed', description: (e as Error).message, tone: 'danger' })
    }
  }

  return (
    <MenuTrigger>
      <IconButton aria-label={`Actions for ${identity.name}`} icon={<MoreHorizontal />} size="sm" variant={variant} />
      <Menu
        aria-label={`Actions for ${identity.name}`}
        disabledKeys={revoked ? ['rotate', 'toggle', 'revoke'] : []}
        onAction={(key) => {
          switch (key) {
            case 'view':
              navigate(paths.identity(identity.id))
              break
            case 'copy':
              void navigator.clipboard?.writeText(identity.id)
              toast({ title: 'Copied identity ID', description: identity.id })
              break
            case 'rotate':
              void run(() => rotate(identity.id), 'Credential rotated', `The previous secret for ${identity.name} works for 24 more hours.`)
              break
            case 'toggle':
              void run(
                () => setStatus([identity.id], identity.status === 'disabled' ? 'active' : 'disabled'),
                identity.status === 'disabled' ? `${identity.name} enabled` : `${identity.name} disabled`,
              )
              break
            case 'revoke':
              onRevoke(identity)
              break
          }
        }}
      >
        {!hideView && <MenuItem id="view" icon={<Eye />}>View details</MenuItem>}
        <MenuItem id="copy" icon={<Copy />}>Copy ID</MenuItem>
        <MenuItem id="rotate" icon={<RotateCw />}>Rotate credential</MenuItem>
        <MenuItem id="toggle" icon={identity.status === 'disabled' ? <Play /> : <Pause />}>
          {identity.status === 'disabled' ? 'Enable' : 'Disable'}
        </MenuItem>
        <MenuSeparator />
        <MenuItem id="revoke" icon={<Trash2 />} isDanger>Revoke…</MenuItem>
      </Menu>
    </MenuTrigger>
  )
}
