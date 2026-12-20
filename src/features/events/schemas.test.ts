import { describe, expect, it } from 'vitest'
import { categorySchema, createEventSchema, itemSchema, joinSchema } from '#/features/events/schemas'

const validEvent = {
  name: 'Week-end au chalet',
  startsOn: '2027-01-10',
  endsOn: '2027-01-12',
  hue: 245,
  emoji: '🏔️',
  participantName: 'Alice',
  categories: [],
}

function errorPaths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) {
  return result.error?.issues.map((issue) => issue.path.join('.')) ?? []
}

describe('createEventSchema', () => {
  it('accepte un événement sans date de fin', () => {
    expect(createEventSchema.safeParse({ ...validEvent, endsOn: null }).success).toBe(true)
  })

  it('nettoie les espaces autour du nom', () => {
    expect(createEventSchema.parse({ ...validEvent, name: '  Week-end  ' }).name).toBe('Week-end')
  })

  it('refuse un nom vide', () => {
    expect(errorPaths(createEventSchema.safeParse({ ...validEvent, name: '   ' }))).toEqual(['name'])
  })

  it('refuse une fin avant le début, sur le champ de fin', () => {
    expect(errorPaths(createEventSchema.safeParse({ ...validEvent, endsOn: '2027-01-09' }))).toEqual(['endsOn'])
  })

  it('accepte une fin le jour du début', () => {
    expect(createEventSchema.safeParse({ ...validEvent, endsOn: '2027-01-10' }).success).toBe(true)
  })

  it('refuse une teinte hors de 0–359', () => {
    expect(errorPaths(createEventSchema.safeParse({ ...validEvent, hue: 360 }))).toEqual(['hue'])
    expect(errorPaths(createEventSchema.safeParse({ ...validEvent, hue: -1 }))).toEqual(['hue'])
  })

  it('refuse un prénom de plus de 80 caractères', () => {
    expect(errorPaths(createEventSchema.safeParse({ ...validEvent, participantName: 'a'.repeat(81) }))).toEqual([
      'participantName',
    ])
  })
})

describe('itemSchema', () => {
  const validItem = { title: 'Charbon', categoryId: null, quantity: '', note: '', assignees: [] }

  it('refuse un titre vide ou fait d’espaces', () => {
    expect(errorPaths(itemSchema.safeParse({ ...validItem, title: '' }))).toEqual(['title'])
    expect(errorPaths(itemSchema.safeParse({ ...validItem, title: '   ' }))).toEqual(['title'])
  })

  it('refuse un titre de plus de 80 caractères', () => {
    expect(errorPaths(itemSchema.safeParse({ ...validItem, title: 'a'.repeat(81) }))).toEqual(['title'])
  })

  it('refuse une quantité de plus de 40 caractères et une note de plus de 500', () => {
    expect(errorPaths(itemSchema.safeParse({ ...validItem, quantity: 'a'.repeat(41), note: 'a'.repeat(501) }))).toEqual([
      'quantity',
      'note',
    ])
  })
})

describe('joinSchema et categorySchema', () => {
  it('refusent un nom vide', () => {
    expect(joinSchema.safeParse({ name: ' ' }).success).toBe(false)
    expect(categorySchema.safeParse({ name: '' }).success).toBe(false)
  })
})
