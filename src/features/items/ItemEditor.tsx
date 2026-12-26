import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Dialog, DialogTrigger, Heading, Modal, ModalOverlay, ToggleButtonGroup } from 'react-aria-components'
import { useFieldContext } from '#/components/form-context'
import { useAppForm } from '#/components/form'
import { Avatar } from '#/components/ui/Avatar'
import { Button } from '#/components/ui/Button'
import { Chip } from '#/components/ui/Chip'
import { Panel } from '#/components/ui/Panel'
import { notify } from '#/components/ui/toasts'
import { AddCategory } from '#/features/events/AddCategory'
import { eventQueryKey, type Participant } from '#/features/events/api'
import type { Category, Item } from '#/features/events/domain'
import { itemSchema, type ItemValues } from '#/features/events/schemas'
import { addItem, deleteItem, setParticipation, updateItem } from '#/features/items/api'

type EditorContext = {
  eventId: string
  categories: Category[]
  participants: Participant[]
  onClose: () => void
}

const sectionLabel = 'text-label font-semibold'
const hint = 'm-0 text-label text-ink-muted'

function CategoryField({ eventId, categories }: Pick<EditorContext, 'eventId' | 'categories'>) {
  const field = useFieldContext<string | null>()
  return (
    <div className="flex flex-col gap-2">
      <span id="item-category-label" className={sectionLabel}>
        Catégorie <span className="font-normal text-ink-muted">(optionnel)</span>
      </span>
      <div className="flex flex-wrap items-start gap-2">
        {categories.length > 0 && (
          <ToggleButtonGroup
            aria-labelledby="item-category-label"
            selectionMode="single"
            selectedKeys={field.state.value ? [field.state.value] : []}
            onSelectionChange={(keys) => {
              const [key] = keys
              field.handleChange(typeof key === 'string' ? key : null)
            }}
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => (
              <Chip key={category.id} id={category.id} palette={category.color}>
                {category.name}
              </Chip>
            ))}
          </ToggleButtonGroup>
        )}
        <AddCategory eventId={eventId} categories={categories} variant="chip" onCreated={field.handleChange} />
      </div>
    </div>
  )
}

function PeopleField({ participants, label, summary }: {
  participants: Participant[]
  label: string
  summary: (names: string[]) => string
}) {
  const field = useFieldContext<string[]>()
  const names = participants.filter((person) => field.state.value.includes(person.id)).map((person) => person.name)
  return (
    <div className="flex flex-col gap-2">
      <span id="item-people-label" className={sectionLabel}>
        {label}
      </span>
      <ToggleButtonGroup
        aria-labelledby="item-people-label"
        selectionMode="multiple"
        selectedKeys={field.state.value}
        onSelectionChange={(keys) => field.handleChange([...keys].map(String))}
        className="flex flex-wrap gap-2"
      >
        {participants.map((person) => (
          <Chip key={person.id} id={person.id}>
            <Avatar name={person.name} color={person.color} size="sm" />
            {person.name}
          </Chip>
        ))}
      </ToggleButtonGroup>
      <p className={hint} aria-live="polite">
        {summary(names)}
      </p>
    </div>
  )
}

export function AddItemPanel({ eventId, categories, participants, onClose, defaultCategoryId }: EditorContext & {
  defaultCategoryId: string | null
}) {
  const queryClient = useQueryClient()
  const defaultValues: ItemValues = { title: '', categoryId: defaultCategoryId, quantity: '', note: '', assignees: [] }

  const form = useAppForm({
    defaultValues,
    validators: { onChange: itemSchema },
    onSubmit: async ({ value }) => {
      try {
        const item = itemSchema.parse(value)
        await addItem(eventId, item)
        await queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) })
        notify(`« ${item.title} » ajouté à la liste`)
        onClose()
      } catch (error) {
        console.error(error)
        notify('L’élément n’a pas pu être ajouté. Réessaie.', 'error')
      }
    },
  })

  return (
    <Panel title="Ajouter un élément" onClose={onClose}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
        className="flex flex-col gap-5"
      >
        <form.AppField name="title">
          {(field) => <field.TextField label="Quoi ?" placeholder="Raclette, glacière, enceinte…" autoFocus />}
        </form.AppField>
        <form.AppField name="categoryId">{() => <CategoryField eventId={eventId} categories={categories} />}</form.AppField>
        <div className="grid grid-cols-2 gap-3">
          <form.AppField name="quantity">
            {(field) => <field.TextField label="Quantité" optional placeholder="2 kg" />}
          </form.AppField>
          <form.AppField name="note">{(field) => <field.TextField label="Note" optional placeholder="Sans gluten" />}</form.AppField>
        </div>
        <div className="flex flex-col gap-2">
          <form.AppField name="assignees">
            {() => (
              <PeopleField
                participants={participants}
                label="Qui s’en occupe ?"
                summary={(names) =>
                  names.length === 0
                    ? 'Personne pour l’instant : l’élément apparaîtra dans « À prendre ».'
                    : `Assigné à : ${names.join(', ')}`
                }
              />
            )}
          </form.AppField>
        </div>
        <form.AppForm>
          <form.SubmitButton>Ajouter à la liste</form.SubmitButton>
        </form.AppForm>
      </form>
    </Panel>
  )
}

function toValues(item: Item): ItemValues {
  return {
    title: item.title,
    categoryId: item.category_id,
    quantity: item.quantity ?? '',
    note: item.note ?? '',
    assignees: item.assignees,
  }
}

type SaveStatus = 'saved' | 'saving' | 'error'

function sameValue(a: unknown, b: unknown) {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((value) => b.includes(value))
  return a === b
}

// Chaque modification est enregistrée seule, après une courte pause dans la saisie.
export function ItemDetailPanel({ eventId, categories, participants, onClose, item }: EditorContext & { item: Item }) {
  const queryClient = useQueryClient()
  const saved = useRef(itemSchema.parse(toValues(item)))
  const queue = useRef(Promise.resolve())
  const [status, setStatus] = useState<SaveStatus>('saved')

  async function persist(values: ItemValues) {
    const next = itemSchema.parse(values)
    const before = saved.current
    const changes = {
      ...(next.title !== before.title && { title: next.title }),
      ...(next.categoryId !== before.categoryId && { category_id: next.categoryId }),
      ...(next.quantity !== before.quantity && { quantity: next.quantity || null }),
      ...(next.note !== before.note && { note: next.note || null }),
    }
    const added = next.assignees.filter((id) => !before.assignees.includes(id))
    const removed = before.assignees.filter((id) => !next.assignees.includes(id))
    if (Object.keys(changes).length === 0 && added.length === 0 && removed.length === 0) return

    setStatus('saving')
    try {
      if (Object.keys(changes).length > 0) await updateItem(item.id, changes)
      await Promise.all([
        ...added.map((participantId) => setParticipation({ eventId, itemId: item.id, participantId, participating: true })),
        ...removed.map((participantId) => setParticipation({ eventId, itemId: item.id, participantId, participating: false })),
      ])
      saved.current = next
      setStatus('saved')
      await queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) })
    } catch (error) {
      console.error(error)
      setStatus('error')
      throw error
    }
  }

  const form = useAppForm({
    defaultValues: toValues(item),
    validators: { onChange: itemSchema },
    listeners: {
      onChange: ({ formApi }) => {
        if (formApi.state.isValid) void formApi.handleSubmit()
      },
      onChangeDebounceMs: 500,
    },
    onSubmit: ({ value }) => {
      queue.current = queue.current.then(() => persist(value)).catch(() => undefined)
      return queue.current
    },
  })

  // Une modification d'un autre membre (temps réel) remplace les champs que tu n'as pas modifiés
  // depuis le dernier enregistrement. Ta saisie en cours, elle, n'est jamais écrasée.
  useEffect(() => {
    const remote = itemSchema.parse(toValues(item))
    const local = form.state.values
    const next = { ...saved.current }
    const adopt = <K extends keyof typeof next>(name: K, setValue: (value: (typeof next)[K]) => void) => {
      if (!sameValue(local[name], saved.current[name])) return
      next[name] = remote[name]
      if (!sameValue(local[name], remote[name])) setValue(remote[name])
    }
    adopt('title', (value) => form.setFieldValue('title', value))
    adopt('categoryId', (value) => form.setFieldValue('categoryId', value))
    adopt('quantity', (value) => form.setFieldValue('quantity', value))
    adopt('note', (value) => form.setFieldValue('note', value))
    adopt('assignees', (value) => form.setFieldValue('assignees', value))
    saved.current = next
  }, [item, form])

  // Les saisies encore en attente sont enregistrées avant de fermer. En cas d'échec, le panneau reste
  // ouvert sur « Réessayer ». Une saisie invalide (titre vidé) n'est pas enregistrable : on l'abandonne.
  async function close() {
    if (!form.state.isValid) return onClose()
    const values = form.state.values
    const saving = queue.current.then(() => persist(values))
    queue.current = saving.catch(() => undefined)
    try {
      await saving
      onClose()
    } catch {
      // L'échec est déjà affiché par persist().
    }
  }

  const remove = useMutation({
    mutationFn: () => deleteItem(item.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) })
      notify(`« ${item.title} » supprimé`)
      onClose()
    },
    onError: (error) => {
      console.error(error)
      notify('L’élément n’a pas pu être supprimé. Réessaie.', 'error')
    },
  })

  const author = participants.find((person) => person.id === item.created_by)

  return (
    <Panel title={item.title} onClose={close}>
      <div className="-mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-ink-muted">
        {author && <span>Ajouté par {author.name}</span>}
        <span aria-live="polite">
          {status === 'saved' && (
            <span className="inline-flex items-center gap-1 font-semibold text-success">
              <Check className="size-4" strokeWidth={3} aria-hidden />
              Enregistré
            </span>
          )}
          {status === 'saving' && 'Enregistrement…'}
          {status === 'error' && (
            <span className="inline-flex items-center gap-2 font-semibold text-danger">
              Échec de l’enregistrement
              <Button variant="secondary" onPress={() => void form.handleSubmit()} className="h-8">
                Réessayer
              </Button>
            </span>
          )}
        </span>
      </div>

      <form noValidate onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-5">
        <form.AppField name="title">{(field) => <field.TextField label="Nom" />}</form.AppField>
        <form.AppField name="categoryId">{() => <CategoryField eventId={eventId} categories={categories} />}</form.AppField>
        <div className="grid grid-cols-2 gap-3">
          <form.AppField name="quantity">{(field) => <field.TextField label="Quantité" optional />}</form.AppField>
          <form.AppField name="note">{(field) => <field.TextField label="Note" optional />}</form.AppField>
        </div>
        <form.AppField name="assignees">
          {() => (
            <div className="flex flex-col gap-2">
              <p className={hint}>Touche un prénom pour ajouter ou retirer quelqu’un. Tout est enregistré automatiquement.</p>
              <PeopleField
                participants={participants}
                label="Qui participe ?"
                summary={(names) => (names.length === 0 ? 'Personne pour l’instant.' : `Participent : ${names.join(', ')}`)}
              />
            </div>
          )}
        </form.AppField>
      </form>

      <DialogTrigger>
        <Button variant="danger">
          <Trash2 className="size-5" aria-hidden />
          Supprimer l’élément
        </Button>
        <ModalOverlay isDismissable className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-5">
          <Modal className="w-full max-w-narrow rounded-3xl bg-surface p-6 shadow-popover">
            <Dialog role="alertdialog" className="flex flex-col gap-4 outline-none">
              {({ close: dismiss }) => (
                <>
                  <Heading slot="title" className="m-0 font-display text-title-sm font-bold">
                    Supprimer « {item.title} » ?
                  </Heading>
                  <p className="m-0 text-sm text-ink-muted">L’élément disparaîtra de la liste pour tout le groupe.</p>
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onPress={dismiss} autoFocus>
                      Annuler
                    </Button>
                    <Button
                      variant="secondary"
                      onPress={() => remove.mutate()}
                      isPending={remove.isPending}
                      className="border-danger-line bg-danger-soft text-danger"
                    >
                      Supprimer
                    </Button>
                  </div>
                </>
              )}
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    </Panel>
  )
}
