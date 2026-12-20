import type { QueryClient } from '@tanstack/react-query'
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { Button } from 'react-aria-components'
import { ToastArea } from '#/components/ui/Toast'
import { supabase } from '#/lib/supabase'

class SessionError extends Error {}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Chaque visiteur a une session : anonyme à la première visite, réutilisée ensuite.
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw new SessionError(error.message, { cause: error })
    if (data.session) return { session: data.session }

    const anonymous = await supabase.auth.signInAnonymously()
    if (anonymous.error) throw new SessionError(anonymous.error.message, { cause: anonymous.error })
    if (!anonymous.data.session) throw new SessionError('Connexion anonyme sans session')
    return { session: anonymous.data.session }
  },
  component: () => (
    <>
      <Outlet />
      <ToastArea />
    </>
  ),
  errorComponent: RootError,
})

function RootError({ error }: ErrorComponentProps) {
  const router = useRouter()
  const message =
    error instanceof SessionError
      ? 'Impossible de démarrer ta session pour l’instant.'
      : 'Une erreur inattendue est survenue.'

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="flex max-w-narrow flex-col items-center gap-4 text-center">
        <p className="text-base text-ink">{message}</p>
        <Button
          onPress={() => router.invalidate()}
          className="min-h-11 rounded-xl bg-accent px-5 font-medium text-white outline-none pressed:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Réessayer
        </Button>
      </div>
    </main>
  )
}
