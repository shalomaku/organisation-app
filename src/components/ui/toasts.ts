import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components'

type ToastMessage = { title: string; tone?: 'info' | 'error' }

// File unique des messages passagers (« Lien copié », échecs…), annoncés aux lecteurs d'écran.
export const toasts = new ToastQueue<ToastMessage>({ maxVisibleToasts: 3 })

export function notify(title: string, tone: ToastMessage['tone'] = 'info') {
  toasts.add({ title, tone }, { timeout: tone === 'error' ? 8000 : 4000 })
}
