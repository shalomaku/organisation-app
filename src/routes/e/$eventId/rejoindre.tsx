import { createFileRoute, redirect } from '@tanstack/react-router'
import { fetchMyParticipantId, invitePreviewQueryOptions, isEventId } from '#/features/events/api'
import { JoinForm } from '#/features/events/JoinForm'

export const Route = createFileRoute('/e/$eventId/rejoindre')({
  beforeLoad: async ({ params, context }) => {
    if (!isEventId(params.eventId)) return
    const me = await fetchMyParticipantId(params.eventId, context.session.user.id)
    if (me) throw redirect({ to: '/e/$eventId', params })
  },
  loader: ({ params, context }) =>
    isEventId(params.eventId) ? context.queryClient.ensureQueryData(invitePreviewQueryOptions(params.eventId)) : null,
  pendingComponent: JoinPending,
  component: JoinPage,
})

function JoinPage() {
  const invite = Route.useLoaderData()

  if (!invite) {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="flex max-w-narrow flex-col items-center gap-3 text-center">
          <h1 className="m-0 font-display text-2xl font-bold">Ce lien ne correspond à aucun événement</h1>
          <p className="m-0 text-sm text-ink-muted">Vérifie le lien reçu, ou demande à l’organisateur de te le renvoyer.</p>
        </div>
      </main>
    )
  }

  return (
    <main>
      <JoinForm invite={invite} />
    </main>
  )
}

function JoinPending() {
  return (
    <main aria-busy className="flex flex-col gap-6 px-5 pt-6 lg:mx-auto lg:mt-14 lg:max-w-form">
      <div className="aspect-video animate-pulse rounded-3xl bg-line" />
      <div className="h-12 animate-pulse rounded-2xl bg-line" />
    </main>
  )
}
