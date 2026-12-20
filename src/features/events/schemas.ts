import { z } from 'zod'

const isoDate = z.iso.date('Date invalide')

const name = (label: string) =>
  z.string().trim().min(1, `${label} est requis`).max(80, `${label} ne doit pas dépasser 80 caractères`)

export const createEventSchema = z
  .object({
    name: name('Le nom'),
    startsOn: isoDate,
    endsOn: isoDate.nullable(),
    hue: z.int().min(0).max(359),
    emoji: z.string().min(1, 'Choisissez un emoji'),
    participantName: name('Votre prénom'),
    categories: z.array(z.string()),
  })
  .refine((event) => event.endsOn === null || event.endsOn >= event.startsOn, {
    path: ['endsOn'],
    error: 'La fin ne peut pas précéder le début',
  })

export const joinSchema = z.object({ name: name('Votre prénom') })

export const categorySchema = z.object({ name: name('Le nom') })

export const itemSchema = z.object({
  title: name('Le titre'),
  categoryId: z.string().nullable(),
  quantity: z.string().trim().max(40, 'La quantité ne doit pas dépasser 40 caractères'),
  note: z.string().trim().max(500, 'La note ne doit pas dépasser 500 caractères'),
  assignees: z.array(z.string()),
})

export type CreateEventValues = z.input<typeof createEventSchema>
export type ItemValues = z.input<typeof itemSchema>
