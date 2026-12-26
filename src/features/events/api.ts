import type { PostgrestError } from '@supabase/supabase-js'
import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { supabase } from '#/lib/supabase'
import { SUGGESTED_CATEGORIES } from '#/features/events/categories'
import type { Category, Item } from '#/features/events/domain'
import type { createEventSchema } from '#/features/events/schemas'

export type Participant = { id: string; name: string; color: number }

export type EventData = {
  event: {
    id: string
    name: string
    starts_on: string
    ends_on: string | null
    hue: number
    emoji: string
    created_by: string | null
  }
  participants: Participant[]
  categories: Category[]
  items: Item[]
  me: string
  // Éléments que j'ai cochés dans « Mes éléments ». La RLS ne renvoie que mes propres coches.
  checkedItemIds: string[]
}

const UUID = z.uuid()

function unwrap<T>(result: { data: T | null; error: PostgrestError | null }): T {
  if (result.error) throw result.error
  if (result.data === null) throw new Error('Réponse Supabase vide')
  return result.data
}

export function isEventId(value: string) {
  return UUID.safeParse(value).success
}

export const eventQueryKey = (eventId: string) => ['event', eventId] as const

// Une seule requête par événement : tout changement reçu en direct l'invalide en entier.
export function eventQueryOptions(eventId: string, userId: string) {
  return queryOptions({
    queryKey: eventQueryKey(eventId),
    queryFn: async (): Promise<EventData> => {
      const [event, participants, categories, items, membership, checks] = await Promise.all([
        supabase
          .from('events')
          .select('id, name, starts_on, ends_on, hue, emoji, created_by')
          .eq('id', eventId)
          .single(),
        supabase.from('participants').select('id, name, color').eq('event_id', eventId).order('created_at'),
        supabase.from('categories').select('id, name, color').eq('event_id', eventId).order('created_at'),
        supabase
          .from('items')
          .select('id, category_id, title, quantity, note, created_by, created_at, item_assignees(participant_id, created_at)')
          .eq('event_id', eventId)
          .order('created_at'),
        supabase
          .from('event_members')
          .select('participant_id')
          .eq('event_id', eventId)
          .eq('user_id', userId)
          .single(),
        supabase.from('item_checks').select('item_id').eq('event_id', eventId),
      ])

      return {
        event: unwrap(event),
        participants: unwrap(participants),
        categories: unwrap(categories),
        items: unwrap(items).map(({ item_assignees, ...item }) => ({
          ...item,
          assignees: item_assignees
            .toSorted((a, b) => a.created_at.localeCompare(b.created_at))
            .map((assignee) => assignee.participant_id),
        })),
        me: unwrap(membership).participant_id,
        checkedItemIds: unwrap(checks).map((check) => check.item_id),
      }
    },
  })
}

export async function fetchMyParticipantId(eventId: string, userId: string) {
  const { data, error } = await supabase
    .from('event_members')
    .select('participant_id')
    .eq('event_id', eventId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.participant_id ?? null
}

const invitePreviewSchema = z.object({
  id: z.string(),
  name: z.string(),
  starts_on: z.string(),
  ends_on: z.string().nullable(),
  hue: z.number(),
  emoji: z.string(),
  inviter: z.string().nullable(),
  participants: z.array(z.object({ id: z.string(), name: z.string(), color: z.number() })),
  item_count: z.number(),
})

export type InvitePreview = z.infer<typeof invitePreviewSchema>

export function invitePreviewQueryOptions(eventId: string) {
  return queryOptions({
    queryKey: ['event-invite', eventId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_event_invite', { p_event_id: eventId })
      if (error) throw error
      return data === null ? null : invitePreviewSchema.parse(data)
    },
  })
}

export async function createEvent(values: z.output<typeof createEventSchema>) {
  const { data, error } = await supabase.rpc('create_event', {
    p_name: values.name,
    p_starts_on: values.startsOn,
    p_ends_on: values.endsOn ?? undefined,
    p_hue: values.hue,
    p_emoji: values.emoji,
    p_participant_name: values.participantName,
    p_categories: SUGGESTED_CATEGORIES.filter((category) => values.categories.includes(category.name)).map(
      ({ name, color }) => ({ name, color }),
    ),
  })
  if (error) throw error
  return data
}

export async function joinEvent(eventId: string, name: string) {
  const { error } = await supabase.rpc('join_event', { p_event_id: eventId, p_name: name })
  if (error) throw error
}

export async function claimParticipant(eventId: string, participantId: string) {
  const { error } = await supabase.rpc('claim_participant', {
    p_event_id: eventId,
    p_participant_id: participantId,
  })
  if (error) throw error
}

export async function createCategory(eventId: string, name: string, color: number) {
  const { data } = await supabase
    .from('categories')
    .insert({ event_id: eventId, name, color })
    .select('id')
    .single()
    .throwOnError()
  return data.id
}

// Code Postgres d'une violation d'unicité : prénom ou nom de catégorie déjà pris.
export const UNIQUE_VIOLATION = '23505'
