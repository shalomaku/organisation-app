import { getLocalTimeZone, today } from '@internationalized/date'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import {
  ColorSlider,
  ColorThumb,
  Label,
  SliderTrack,
  ToggleButton,
  ToggleButtonGroup,
  parseColor,
} from 'react-aria-components'
import { useAppForm } from '#/components/form'
import { Chip } from '#/components/ui/Chip'
import { EmojiPickerButton } from '#/components/ui/EmojiPicker'
import { createEvent } from '#/features/events/api'
import { SUGGESTED_CATEGORIES } from '#/features/events/categories'
import { hueToColor } from '#/features/events/domain'
import { createEventSchema, type CreateEventValues } from '#/features/events/schemas'

const SUGGESTED_EMOJIS = [
  { char: '🏔️', label: 'Montagne' },
  { char: '🏖️', label: 'Plage' },
  { char: '⛺', label: 'Camping' },
  { char: '🎂', label: 'Anniversaire' },
  { char: '✈️', label: 'Voyage' },
  { char: '🎉', label: 'Fête' },
]

function isSuggested(emoji: string) {
  return SUGGESTED_EMOJIS.some((suggestion) => suggestion.char === emoji)
}

const sectionLabel = 'text-label font-semibold'
const hint = 'm-0 text-label text-ink-muted'

export function CreateEventForm() {
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const defaultValues: CreateEventValues = {
    name: '',
    startsOn: today(getLocalTimeZone()).toString(),
    endsOn: null,
    hue: 245,
    emoji: SUGGESTED_EMOJIS[0].char,
    participantName: '',
    categories: [],
  }

  const form = useAppForm({
    defaultValues,
    validators: { onChange: createEventSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(null)
      try {
        const eventId = await createEvent(createEventSchema.parse(value))
        await navigate({ to: '/e/$eventId', params: { eventId } })
      } catch (error) {
        console.error(error)
        setSubmitError('La création a échoué. Vérifie ta connexion et réessaie.')
      }
    },
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
      className="flex min-h-dvh flex-col gap-5 px-5 pt-6 pb-7 lg:mx-auto lg:mt-14 lg:mb-14 lg:min-h-0 lg:max-w-form lg:rounded-3xl lg:border lg:border-line lg:bg-surface lg:p-9 lg:shadow-card"
    >
      <div className="flex flex-col gap-2">
        <span className="text-label font-semibold text-accent">Nouvel événement</span>
        <h1 className="m-0 font-display text-title-lg font-bold tracking-tight">Qu’est-ce qu’on prépare ?</h1>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <form.AppField name="startsOn">{(field) => <field.DateField label="Du" />}</form.AppField>
        <form.AppField name="endsOn">{(field) => <field.DateField label="Au" optional />}</form.AppField>
      </div>

      <form.AppField name="name">{(field) => <field.TextField label="Nom" placeholder="Week-end à Annecy" />}</form.AppField>

      <form.Field name="hue">
        {(field) => (
          <ColorSlider
            channel="hue"
            value={parseColor(hueToColor(field.state.value))}
            // Le curseur va jusqu'à 360 inclus, qui est la même couleur que 0.
            onChange={(color) => field.handleChange(Math.round(color.getChannelValue('hue')) % 360)}
            className="flex flex-col gap-2"
          >
            <Label className={sectionLabel}>Couleur</Label>
            <div className="flex items-center gap-4">
              <span className="size-10 shrink-0 rounded-full" style={{ background: hueToColor(field.state.value) }} />
              <SliderTrack className="h-4 flex-1 rounded-full">
                <ColorThumb className="top-1/2 size-7 rounded-full border-3 border-ink bg-white focus-ring" />
              </SliderTrack>
            </div>
            <p className={hint}>Glisse pour choisir la teinte. La luminosité est fixée pour que le texte reste lisible.</p>
          </ColorSlider>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.hue}>
        {(hue) => (
          <form.Field name="emoji">
            {(field) => (
              <div className="flex flex-col gap-2">
                <span id="emoji-label" className={sectionLabel}>
                  Emoji
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <ToggleButtonGroup
                    aria-labelledby="emoji-label"
                    selectionMode="single"
                    disallowEmptySelection
                    selectedKeys={[field.state.value]}
                    onSelectionChange={(keys) => {
                      const [emoji] = keys
                      if (typeof emoji === 'string') field.handleChange(emoji)
                    }}
                    className="flex flex-wrap items-center gap-2"
                  >
                    {/* Un emoji choisi dans le panneau « … » s'ajoute aux six proposés. */}
                    {[...SUGGESTED_EMOJIS.map(({ char }) => char), ...(isSuggested(field.state.value) ? [] : [field.state.value])].map(
                      (char) => (
                        <ToggleButton
                          key={char}
                          id={char}
                          aria-label={SUGGESTED_EMOJIS.find((emoji) => emoji.char === char)?.label}
                          className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-title-sm leading-none focus-ring selected:border-2"
                          style={field.state.value === char ? { borderColor: hueToColor(hue) } : undefined}
                        >
                          {char}
                        </ToggleButton>
                      ),
                    )}
                  </ToggleButtonGroup>
                  <EmojiPickerButton onSelect={field.handleChange} />
                </div>
              </div>
            )}
          </form.Field>
        )}
      </form.Subscribe>

      <form.Field name="categories">
        {(field) => (
          <div className="flex flex-col gap-2">
            <span id="categories-label" className={sectionLabel}>
              Catégories de départ <span className="font-normal text-ink-muted">(optionnel)</span>
            </span>
            <p className={hint}>Tout le monde pourra en ajouter ensuite.</p>
            <ToggleButtonGroup
              aria-labelledby="categories-label"
              selectionMode="multiple"
              selectedKeys={field.state.value}
              onSelectionChange={(keys) => field.handleChange([...keys].map(String))}
              className="flex flex-wrap gap-2"
            >
              {SUGGESTED_CATEGORIES.map(({ name, color }) => (
                <Chip key={name} id={name} palette={color}>
                  {name}
                </Chip>
              ))}
            </ToggleButtonGroup>
          </div>
        )}
      </form.Field>

      <form.AppField name="participantName">
        {(field) => <field.TextField label="Ton prénom" placeholder="Camille" />}
      </form.AppField>

      <div className="flex-1 lg:hidden" />
      {submitError && (
        <p role="alert" className="m-0 text-sm text-danger">
          {submitError}
        </p>
      )}
      <form.AppForm>
        <form.SubmitButton>
          Créer et obtenir le lien
          <ArrowRight className="size-5" strokeWidth={2.2} aria-hidden />
        </form.SubmitButton>
      </form.AppForm>
    </form>
  )
}
