import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { useAppForm } from '#/components/form'
import { AvatarStack, Avatar } from '#/components/ui/Avatar'
import { Button } from '#/components/ui/Button'
import { notify } from '#/components/ui/toasts'
import { claimParticipant, joinEvent, UNIQUE_VIOLATION, type InvitePreview } from '#/features/events/api'
import { formatEventDates, hueToColor } from '#/features/events/domain'
import { joinSchema } from '#/features/events/schemas'

export function JoinForm({ invite }: { invite: InvitePreview }) {
  const navigate = useNavigate()
  const goToList = () => navigate({ to: '/e/$eventId', params: { eventId: invite.id } })

  const form = useAppForm({
    defaultValues: { name: '' },
    validators: { onChange: joinSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        await joinEvent(invite.id, joinSchema.parse(value).name)
        await goToList()
      } catch (error) {
        if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
          formApi.setFieldMeta('name', (meta) => ({
            ...meta,
            errorMap: { ...meta.errorMap, onSubmit: 'Ce prénom est déjà pris. Si c’est toi, choisis-le juste en dessous.' },
          }))
          return
        }
        console.error(error)
        notify('Impossible de rejoindre la liste. Réessaie.', 'error')
      }
    },
  })

  const [claimed, setClaimed] = useState<string | null>(null)
  const [isClaiming, setIsClaiming] = useState(false)
  const claimedName = invite.participants.find((participant) => participant.id === claimed)?.name

  async function claim() {
    if (!claimed) return
    setIsClaiming(true)
    try {
      await claimParticipant(invite.id, claimed)
      await goToList()
    } catch (error) {
      console.error(error)
      notify('Impossible de reprendre ce nom. Réessaie.', 'error')
      setIsClaiming(false)
    }
  }

  const color = hueToColor(invite.hue)

  return (
    <div className="flex min-h-dvh flex-col gap-6 px-5 pt-6 pb-7 lg:mx-auto lg:mt-14 lg:min-h-0 lg:max-w-form lg:rounded-3xl lg:border lg:border-line lg:bg-surface lg:p-9 lg:shadow-card">
      <section className="flex flex-col gap-4 rounded-3xl p-6 text-white" style={{ background: color }}>
        <span className="flex size-12 items-center justify-center rounded-card bg-white/15 text-title leading-none" aria-hidden>
          {invite.emoji}
        </span>
        <div className="flex flex-col gap-2">
          {invite.inviter && <span className="text-sm text-white/85">{invite.inviter} t’invite à préparer</span>}
          <h1 className="m-0 font-display text-3xl leading-tight font-bold tracking-tight">{invite.name}</h1>
          <span className="text-sm text-white/85">{formatEventDates(invite.starts_on, invite.ends_on)}</span>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <AvatarStack people={invite.participants} ringClassName="border-white/0" />
          <span className="text-label text-white/85">
            {invite.participants.length} {invite.participants.length > 1 ? 'personnes' : 'personne'} · {invite.item_count}{' '}
            {invite.item_count > 1 ? 'éléments' : 'élément'} dans la liste
          </span>
        </div>
      </section>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <form.AppField name="name">
            {(field) => <field.TextField label="Comment tu t’appelles ?" placeholder="Ton prénom" size="lg" />}
          </form.AppField>
          <p className="m-0 text-label text-ink-muted">
            Pas besoin de compte. Ton prénom s’affichera à côté des éléments que tu prends.
          </p>
        </div>
        <form.AppForm>
          <form.SubmitButton>Rejoindre la liste</form.SubmitButton>
        </form.AppForm>
      </form>

      {invite.participants.length > 0 && (
        <div className="flex flex-col gap-3 pt-1">
          <span id="claim-label" className="text-label font-semibold text-ink-muted">
            Déjà dans le groupe ? Choisis ton nom
          </span>
          <ToggleButtonGroup
            aria-labelledby="claim-label"
            selectionMode="single"
            selectedKeys={claimed ? [claimed] : []}
            onSelectionChange={(keys) => {
              const [key] = keys
              setClaimed(typeof key === 'string' ? key : null)
            }}
            className="flex flex-wrap gap-2"
          >
            {invite.participants.map((participant) => (
              <ToggleButton
                key={participant.id}
                id={participant.id}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface pr-4 pl-2 text-sm font-medium focus-ring selected:border-accent selected:bg-accent-soft selected:inset-ring selected:inset-ring-accent selected:font-semibold"
              >
                <Avatar name={participant.name} color={participant.color} />
                {participant.name}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {claimedName && (
            <Button variant="secondary" onPress={claim} isPending={isClaiming} className="h-12 self-start">
              Continuer en tant que {claimedName}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
