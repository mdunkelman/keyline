import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Dialog as RACDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogProps as RACDialogProps,
  type ModalOverlayProps,
} from 'react-aria-components'
import { cn } from '../../lib/cn'
import { IconButton } from '../Button'

export { DialogTrigger }

export interface DialogProps extends Omit<RACDialogProps, 'children'> {
  title: ReactNode
  description?: ReactNode
  /** Footer actions. Receives `close` so buttons can dismiss the dialog. */
  footer?: ReactNode | ((close: () => void) => ReactNode)
  children?: ReactNode | ((close: () => void) => ReactNode)
  size?: 'sm' | 'md' | 'lg'
  /** Hide the × button — e.g. for confirmations that need an explicit choice. */
  hideCloseButton?: boolean
  /** Controlled open state, for dialogs opened without a DialogTrigger. */
  isOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  /** Close on outside click. Defaults to true, except for alert dialogs. */
  isDismissable?: boolean
}

export interface ModalProps extends ModalOverlayProps {
  /** Allow closing by clicking outside. Off by default for dialogs with unsaved input. */
  isDismissable?: boolean
}

const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }

/**
 * Modal dialog. React Aria traps focus inside, restores focus to the trigger
 * on close, closes on Escape, hides the rest of the page from screen readers
 * and locks page scroll.
 *
 * Usage: `<DialogTrigger><Button/><Dialog title="…"/></DialogTrigger>`
 * or controlled via `<DialogModal isOpen onOpenChange>`.
 */
export function Dialog({
  title,
  description,
  footer,
  children,
  size = 'md',
  hideCloseButton,
  role,
  className,
  isOpen,
  onOpenChange,
  isDismissable = role !== 'alertdialog',
  ...props
}: DialogProps) {
  return (
    <DialogModal isDismissable={isDismissable} isOpen={isOpen} onOpenChange={onOpenChange} className={sizes[size]}>
      <RACDialog
        {...props}
        role={role}
        className={cn('flex max-h-[inherit] flex-col outline-none', className as string)}
      >
        {({ close }) => (
          <>
            <header className="flex items-start gap-4 px-5 pt-5 pb-3">
              <div className="flex flex-1 flex-col gap-1">
                <Heading slot="title" className="text-lg font-semibold tracking-tight text-fg">
                  {title}
                </Heading>
                {description && <p className="text-sm text-fg-muted">{description}</p>}
              </div>
              {!hideCloseButton && (
                <IconButton aria-label="Close" size="sm" icon={<X />} onPress={close} className="-mr-1.5 -mt-0.5" />
              )}
            </header>
            {children && (
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2">
                {typeof children === 'function' ? children(close) : children}
              </div>
            )}
            {footer && (
              <footer className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-sunken px-5 py-3">
                {typeof footer === 'function' ? footer(close) : footer}
              </footer>
            )}
          </>
        )}
      </RACDialog>
    </DialogModal>
  )
}

/** The overlay + positioned panel. Exposed separately for controlled use. */
export function DialogModal({ className, isDismissable = true, children, ...props }: ModalProps) {
  return (
    <ModalOverlay
      {...props}
      isDismissable={isDismissable}
      className="fixed inset-0 z-50 flex items-end justify-center bg-overlay p-2 backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-pop-out sm:items-center sm:p-6"
    >
      <Modal
        className={cn(
          'max-h-[calc(100dvh-2rem)] w-full overflow-hidden rounded-xl border border-line-strong bg-surface-raised shadow-lg data-[entering]:animate-dialog-in',
          className as string,
        )}
      >
        {children}
      </Modal>
    </ModalOverlay>
  )
}
