import { EmojiPicker as Frimousse } from 'frimousse'
import { Ellipsis } from 'lucide-react'
import { useState } from 'react'
import { Button, Dialog, DialogTrigger, Heading, Modal, ModalOverlay, Popover } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'
import { inputClassName } from '#/components/ui/TextField'
import { DESKTOP_QUERY, useMediaQuery } from '#/lib/useMediaQuery'

// Données copiées depuis emojibase-data au build (vite.config.ts) : aucun appel à un CDN.
const EMOJIBASE_URL = '/emojibase-data'

function EmojiList({ onSelect, autoFocus }: { onSelect: (emoji: string) => void; autoFocus: boolean }) {
  return (
    <Frimousse.Root
      locale="fr"
      emojibaseUrl={EMOJIBASE_URL}
      columns={8}
      onEmojiSelect={({ emoji }) => onSelect(emoji)}
      className="flex h-emoji-list flex-col gap-2"
    >
      <Frimousse.Search
        aria-label="Rechercher un emoji"
        placeholder="Rechercher un emoji"
        autoFocus={autoFocus}
        className={twMerge(inputClassName, 'h-10 shrink-0')}
      />
      <Frimousse.Viewport className="relative flex-1 outline-none">
        <Frimousse.Loading className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">
          Chargement des emoji…
        </Frimousse.Loading>
        <Frimousse.Empty className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">
          Aucun emoji trouvé
        </Frimousse.Empty>
        <Frimousse.List
          className="pb-2 select-none"
          components={{
            CategoryHeader: ({ category, ...props }) => (
              <div {...props} className="bg-surface pt-3 pb-1 text-xs font-semibold text-ink-muted">
                {category.label}
              </div>
            ),
            Row: ({ children, ...props }) => <div {...props}>{children}</div>,
            Emoji: ({ emoji, ...props }) => (
              <button
                {...props}
                className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-title-sm leading-none data-active:bg-subtle"
              >
                {emoji.emoji}
              </button>
            ),
          }}
        />
      </Frimousse.Viewport>
    </Frimousse.Root>
  )
}

// Bouton « … » : tous les emoji, avec recherche. Popover sur ordinateur, bottom sheet sur mobile.
export function EmojiPickerButton({ onSelect }: { onSelect: (emoji: string) => void }) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [isOpen, setIsOpen] = useState(false)

  const select = (emoji: string) => {
    onSelect(emoji)
    setIsOpen(false)
  }

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button
        aria-label="Plus d’emoji"
        className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface text-ink-muted focus-ring"
      >
        <Ellipsis className="size-5" aria-hidden />
      </Button>
      {isDesktop ? (
        <Popover placement="bottom start" className="w-emoji-picker rounded-2xl border border-line bg-surface p-3 shadow-popover">
          <Dialog aria-label="Choisir un emoji" className="outline-none">
            <EmojiList onSelect={select} autoFocus />
          </Dialog>
        </Popover>
      ) : (
        <ModalOverlay isDismissable className="fixed inset-0 z-40 flex flex-col justify-end bg-ink/40 pt-12">
          <Modal className="flex max-h-full flex-col rounded-t-3xl bg-surface">
            <Dialog className="flex min-h-0 flex-col gap-4 px-5 pt-3 pb-7 outline-none">
              <span aria-hidden className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line" />
              <Heading slot="title" className="m-0 font-display text-title-sm font-bold tracking-tight">
                Choisir un emoji
              </Heading>
              <EmojiList onSelect={select} autoFocus={false} />
            </Dialog>
          </Modal>
        </ModalOverlay>
      )}
    </DialogTrigger>
  )
}
