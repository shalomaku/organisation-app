import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { eventQueryKey, type EventData } from '#/features/events/api'
import { supabase } from '#/lib/supabase'

const TABLES = ['participants', 'categories', 'items', 'item_assignees', 'item_checks'] as const

// Un DELETE ne porte que la clé primaire : on vérifie que la ligne supprimée est dans la liste affichée.
function concernsEvent(table: (typeof TABLES)[number], old: Record<string, unknown>, data: EventData | undefined) {
  if (!data) return false
  switch (table) {
    case 'participants':
      return data.participants.some((participant) => participant.id === old.id)
    case 'categories':
      return data.categories.some((category) => category.id === old.id)
    case 'items':
      return data.items.some((item) => item.id === old.id)
    case 'item_assignees':
    case 'item_checks':
      return data.items.some((item) => item.id === old.item_id)
  }
}

// Recharge la liste quand un autre membre la modifie. Les champs en cours d'édition ne sont pas
// écrasés : la fiche d'un élément garde son propre état de formulaire.
export function useEventRealtime(eventId: string) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const queryKey = eventQueryKey(eventId)
    const refresh = () => void queryClient.invalidateQueries({ queryKey })
    const filter = `event_id=eq.${eventId}`
    const channel = supabase.channel(`event:${eventId}`)

    for (const table of TABLES) {
      channel
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table, filter }, refresh)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table, filter }, refresh)
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table }, ({ old }) => {
          if (concernsEvent(table, old, queryClient.getQueryData<EventData>(queryKey))) refresh()
        })
    }
    // Les changements faits avant l'abonnement, ou pendant une coupure (téléphone en veille, réseau
    // perdu), ne sont pas rejoués : on recharge la liste à chaque (ré)abonnement.
    channel.subscribe((status, error) => {
      if (status === 'SUBSCRIBED') refresh()
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') console.error('Temps réel indisponible', status, error)
    })

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [eventId, queryClient])
}
