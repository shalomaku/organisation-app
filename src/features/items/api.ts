import { supabase } from '#/lib/supabase'
import type { itemSchema } from '#/features/events/schemas'
import type { z } from 'zod'

export async function setParticipation({
  eventId,
  itemId,
  participantId,
  participating,
}: {
  eventId: string
  itemId: string
  participantId: string
  participating: boolean
}) {
  const { error } = participating
    ? await supabase.from('item_assignees').insert({ event_id: eventId, item_id: itemId, participant_id: participantId })
    : await supabase.from('item_assignees').delete().eq('item_id', itemId).eq('participant_id', participantId)
  if (error) throw error
}

export async function addItem(eventId: string, values: z.output<typeof itemSchema>) {
  const { data, error } = await supabase.rpc('add_item', {
    p_event_id: eventId,
    p_title: values.title,
    p_participant_ids: values.assignees,
    p_category_id: values.categoryId ?? undefined,
    p_quantity: values.quantity || undefined,
    p_note: values.note || undefined,
  })
  if (error) throw error
  return data
}

type ItemChanges = { title?: string; category_id?: string | null; quantity?: string | null; note?: string | null }

export async function updateItem(itemId: string, changes: ItemChanges) {
  const { error } = await supabase.from('items').update(changes).eq('id', itemId)
  if (error) throw error
}

export async function deleteItem(itemId: string) {
  const { error } = await supabase.from('items').delete().eq('id', itemId)
  if (error) throw error
}

export async function setChecked({
  eventId,
  itemId,
  participantId,
  checked,
}: {
  eventId: string
  itemId: string
  participantId: string
  checked: boolean
}) {
  const { error } = checked
    ? await supabase.from('item_checks').insert({ event_id: eventId, item_id: itemId, participant_id: participantId })
    : await supabase.from('item_checks').delete().eq('item_id', itemId).eq('participant_id', participantId)
  if (error) throw error
}
