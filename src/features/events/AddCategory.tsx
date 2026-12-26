import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button, FieldError, Input, Label, TextField } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'
import { notify } from '#/components/ui/toasts'
import { inputClassName } from '#/components/ui/TextField'
import { createCategory, eventQueryKey, UNIQUE_VIOLATION } from '#/features/events/api'
import { nextPaletteIndex, type Category } from '#/features/events/domain'
import { categorySchema } from '#/features/events/schemas'

type AddCategoryProps = {
  eventId: string
  categories: Category[]
  variant: 'chip' | 'row'
  onCreated?: (categoryId: string) => void
}

// Bouton « + » qui se transforme en champ : Entrée crée la catégorie, Échap annule.
export function AddCategory({ eventId, categories, variant, onCreated }: AddCategoryProps) {
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()

  const create = useMutation({
    mutationFn: (validName: string) =>
      createCategory(eventId, validName, nextPaletteIndex(categories.map((category) => category.color))),
    onSuccess: async (categoryId) => {
      await queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) })
      setIsEditing(false)
      setName('')
      onCreated?.(categoryId)
    },
    onError: (failure) => {
      if ((failure as { code?: string }).code === UNIQUE_VIOLATION) {
        setError('Cette catégorie existe déjà.')
        return
      }
      console.error(failure)
      notify('La catégorie n’a pas pu être créée. Réessaie.', 'error')
    },
  })

  if (!isEditing) {
    return variant === 'chip' ? (
      <Button
        aria-label="Nouvelle catégorie"
        onPress={() => setIsEditing(true)}
        className="focus-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-dashed border-line-strong bg-surface text-ink-muted"
      >
        <Plus className="size-4" aria-hidden />
      </Button>
    ) : (
      <Button
        onPress={() => setIsEditing(true)}
        className="focus-ring flex h-10 cursor-pointer items-center gap-3 rounded-control px-3 text-sm font-medium text-ink-muted"
      >
        <Plus className="size-4" aria-hidden />
        Nouvelle catégorie
      </Button>
    )
  }

  function submit() {
    const parsed = categorySchema.safeParse({ name })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message)
      return
    }
    create.mutate(parsed.data.name)
  }

  return (
    <TextField
      autoFocus
      value={name}
      onChange={(value) => {
        setName(value)
        setError(undefined)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          submit()
        }
        if (event.key === 'Escape') {
          setIsEditing(false)
          setName('')
          setError(undefined)
        }
      }}
      isInvalid={error !== undefined}
      isDisabled={create.isPending}
      className={twMerge('flex flex-col gap-1', variant === 'chip' ? 'w-inline-field shrink-0' : 'px-1 pt-1')}
    >
      <Label className="sr-only">Nouvelle catégorie</Label>
      <Input placeholder="Nom de la catégorie" className={twMerge(inputClassName, 'h-9 rounded-full text-label')} />
      <FieldError className="text-label text-danger">{error}</FieldError>
    </TextField>
  )
}
