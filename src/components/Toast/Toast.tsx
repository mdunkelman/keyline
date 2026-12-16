import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import {
  Button,
  Text,
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as RACToastRegion,
} from 'react-aria-components'
import { flushSync } from 'react-dom'
import { cn } from '../../lib/cn'

export interface ToastData {
  title: string
  description?: string
  tone?: 'neutral' | 'success' | 'danger'
}

/**
 * Global toast queue. React Aria's toast API is still marked UNSTABLE, so it's
 * wrapped here: if it changes, only this file needs updating.
 */
export const toastQueue = new ToastQueue<ToastData>({
  maxVisibleToasts: 3,
  // Animate with the View Transitions API where available.
  wrapUpdate(fn) {
    if ('startViewTransition' in document) {
      const transition = document.startViewTransition(() => flushSync(fn))
      // A newer toast update skips the running transition, which rejects
      // `ready`/`finished`. That's expected, not an error: the DOM update still runs.
      transition.ready.catch(() => {})
      transition.finished.catch(() => {})
    } else {
      fn()
    }
  },
})

/** Show a transient confirmation. Errors that need action belong in an Alert, not a toast. */
export function toast(data: ToastData, options: { timeout?: number } = {}) {
  return toastQueue.add(data, { timeout: options.timeout ?? (data.tone === 'danger' ? undefined : 5000) })
}

const icons = { neutral: Info, success: CircleCheck, danger: CircleAlert }
const iconColor = { neutral: 'text-fg-muted', success: 'text-success-text', danger: 'text-danger-text' }

/**
 * Renders queued toasts in a landmark region (F6 moves focus to it).
 * Mount once near the root of the app.
 */
export function ToastRegion() {
  return (
    <RACToastRegion queue={toastQueue} className="fixed right-4 bottom-4 z-[60] flex flex-col-reverse gap-2 outline-none">
      {({ toast: t }) => {
        const tone = t.content.tone ?? 'neutral'
        const Icon = icons[tone]
        return (
          <RACToast
            toast={t}
            style={{ viewTransitionName: t.key }}
            className={cn(
              'flex w-80 items-start gap-2.5 rounded-lg border border-line-strong bg-surface-raised px-3 py-2.5 text-sm text-fg shadow-lg outline-none',
              'data-[focus-visible]:focus-outline',
            )}
          >
            <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', iconColor[tone])} />
            <ToastContent className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Text slot="title" className="font-medium">{t.content.title}</Text>
              {t.content.description && <Text slot="description" className="text-fg-muted">{t.content.description}</Text>}
            </ToastContent>
            <Button
              slot="close"
              aria-label="Dismiss"
              className="-mr-1 flex size-6 shrink-0 items-center justify-center rounded-sm text-fg-subtle outline-none data-[hovered]:bg-surface-hover data-[hovered]:text-fg data-[focus-visible]:focus-outline"
            >
              <X aria-hidden className="size-3.5" />
            </Button>
          </RACToast>
        )
      }}
    </RACToastRegion>
  )
}
