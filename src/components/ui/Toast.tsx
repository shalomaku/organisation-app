import { X } from 'lucide-react'
import {
  Button,
  Text,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as ToastRegion,
} from 'react-aria-components'
import { toasts } from '#/components/ui/toasts'

export function ToastArea() {
  return (
    <ToastRegion
      queue={toasts}
      className="fixed inset-x-4 bottom-24 z-50 flex flex-col-reverse items-center gap-2 outline-none lg:inset-x-auto lg:right-6 lg:bottom-6"
    >
      {({ toast }) => (
        <Toast
          toast={toast}
          className={`flex w-full max-w-narrow items-center gap-3 rounded-xl px-4 py-3 text-sm text-white shadow-popover focus-ring ${toast.content.tone === 'error' ? 'bg-danger' : 'bg-ink'}`}
        >
          <ToastContent className="min-w-0 flex-1">
            <Text slot="title" className="font-medium">
              {toast.content.title}
            </Text>
          </ToastContent>
          <Button
            slot="close"
            aria-label="Fermer"
            className="flex size-8 flex-none items-center justify-center rounded-md outline-none pressed:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="size-4" aria-hidden />
          </Button>
        </Toast>
      )}
    </ToastRegion>
  )
}
