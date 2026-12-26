import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { eventQueryOptions, fetchMyParticipantId, isEventId } from '#/features/events/api'
import { EventPage, EventPagePending } from '#/features/items/EventPage'

// « nouveau » ouvre l'ajout, un identifiant ouvre le détail de l'élément.
const searchSchema = z.object({
  element: z.union([z.literal('nouveau'), z.uuid()]).optional().catch(undefined),
})

export const Route = createFileRoute('/e/$eventId/')({
  validateSearch: searchSchema,
  beforeLoad: async ({ params, context }) => {
    const isMember =
      isEventId(params.eventId) && (await fetchMyParticipantId(params.eventId, context.session.user.id)) !== null
    if (!isMember) throw redirect({ to: '/e/$eventId/rejoindre', params })
  },
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData(eventQueryOptions(params.eventId, context.session.user.id)),
  pendingComponent: EventPagePending,
  component: function EventRoute() {
    const { eventId } = Route.useParams()
    const { element } = Route.useSearch()
    const { session } = Route.useRouteContext()
    return <EventPage eventId={eventId} userId={session.user.id} element={element} />
  },
})
