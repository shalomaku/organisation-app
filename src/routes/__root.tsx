import type { QueryClient } from '@tanstack/react-query'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Chaque visiteur a une session : anonyme à la première visite, réutilisée ensuite.
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    if (data.session) return { session: data.session }

    const anonymous = await supabase.auth.signInAnonymously()
    if (anonymous.error) throw anonymous.error
    if (!anonymous.data.session) throw new Error('Connexion anonyme sans session')
    return { session: anonymous.data.session }
  },
  component: () => <Outlet />,
})
