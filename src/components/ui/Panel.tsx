import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { Button } from '#/components/ui/Button'
import { DESKTOP_QUERY, useMediaQuery } from '#/lib/useMediaQuery'

type PanelProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

// Bottom sheet modale sur mobile, panneau latéral dans la page sur ordinateur.
export function Panel({ title, onClose, children }: PanelProps) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  const header = (
    <div className="flex items-start justify-between gap-3">
      <Heading slot="title" className="m-0 font-display text-title-sm font-bold tracking-tight">
        {title}
      </Heading>
      <Button variant="ghost" aria-label="Fermer" onPress={onClose} className="-mt-2 -mr-2 size-10">
        <X className="size-5" aria-hidden />
      </Button>
    </div>
  )

  if (isDesktop) {
    return (
      <aside aria-label={title} className="sticky top-6 flex w-panel shrink-0 flex-col gap-5 rounded-2xl border border-line bg-surface p-5">
        <Dialog className="flex flex-col gap-5 outline-none">
          {header}
          {children}
        </Dialog>
      </aside>
    )
  }

  return (
    <ModalOverlay
      isOpen
      isDismissable
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      className="fixed inset-0 z-40 flex flex-col justify-end bg-ink/40 pt-12"
    >
      <Modal className="flex max-h-full flex-col rounded-t-3xl bg-surface">
        <Dialog className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-3 pb-7 outline-none">
          <span aria-hidden className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line" />
          {header}
          {children}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
