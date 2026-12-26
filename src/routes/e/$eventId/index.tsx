import { createFileRoute, redirect, stripSearchParams } from '@tanstack/react-router'
import { z } from 'zod'
import { eventQueryOptions, fetchMyParticipantId, isEventId } from '#/features/events/api'
import { EventPage, EventPagePending } from '#/features/items/EventPage'

// « new » ouvre l'ajout, un identifiant ouvre le détail de l'élément.
// La vue et le filtre de catégorie vivent dans l'URL : ils survivent au rechargement et se partagent.
const searchSchema = z.object({
  element: z.union([z.literal('new'), z.uuid()]).optional().catch(undefined),
  view: z.enum(['all', 'mine', 'unclaimed']).default('all').catch('all'),
  category: z.uuid().optional().catch(undefined),
})

export const Route = createFileRoute('/e/$eventId/')({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams({ view: 'all' })] },
  beforeLoad: async ({ params, context }) => {
    const isMember =
      isEventId(params.eventId) && (await fetchMyParticipantId(params.eventId, context.session.user.id)) !== null
    if (!isMember) throw redirect({ to: '/e/$eventId/join', params })
  },
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(eventQueryOptions(params.eventId, context.session.user.id)),
  pendingComponent: EventPagePending,
  component: function EventRoute() {
    const { eventId } = Route.useParams()
    const { element, view, category } = Route.useSearch()
    const { session } = Route.useRouteContext()
    return (
      <EventPage eventId={eventId} userId={session.user.id} element={element} filters={{ view, categoryId: category ?? null }} />
    )
  },
})
