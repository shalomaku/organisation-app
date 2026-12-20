import { describe, expect, it } from 'vitest'
import { filterItems, groupItems, hueToColor, nextPaletteIndex, progress, type Item } from './domain'

const boissons = { id: 'c-boissons', name: 'Boissons', color: 1 }
const jeux = { id: 'c-jeux', name: 'Jeux', color: 3 }

function item(id: string, overrides: Partial<Item> = {}): Item {
  return {
    id,
    category_id: null,
    title: id,
    quantity: null,
    note: null,
    created_by: 'p-alice',
    created_at: '2027-01-01T00:00:00Z',
    assignees: [],
    ...overrides,
  }
}

describe('groupItems', () => {
  it('renvoie une liste à plat quand l’événement n’a aucune catégorie', () => {
    const items = [item('pain'), item('chips')]

    expect(groupItems(items, [])).toEqual({ kind: 'flat', items })
  })

  it('range les éléments non classés sous « Sans catégorie », en dernier', () => {
    const pain = item('pain')
    const eau = item('eau', { category_id: boissons.id })

    expect(groupItems([pain, eau], [boissons])).toEqual({
      kind: 'grouped',
      groups: [
        { category: boissons, items: [eau] },
        { category: null, items: [pain] },
      ],
    })
  })

  it('ne rend pas les groupes vides', () => {
    const eau = item('eau', { category_id: boissons.id })

    expect(groupItems([eau], [boissons, jeux])).toEqual({
      kind: 'grouped',
      groups: [{ category: boissons, items: [eau] }],
    })
  })
})

describe('filterItems', () => {
  const eauPrise = item('eau', { category_id: boissons.id, assignees: ['p-bob'] })
  const jusLibre = item('jus', { category_id: boissons.id })
  const painMoi = item('pain', { assignees: ['p-alice', 'p-bob'] })
  const cartesLibres = item('cartes', { category_id: jeux.id })
  const items = [eauPrise, jusLibre, painMoi, cartesLibres]

  it('« Mes éléments » garde ceux où mon participant figure', () => {
    expect(filterItems(items, { view: 'miens', me: 'p-alice', categoryId: null })).toEqual([painMoi])
  })

  it('« À prendre » garde ceux sans participant', () => {
    expect(filterItems(items, { view: 'a-prendre', me: 'p-alice', categoryId: null })).toEqual([
      jusLibre,
      cartesLibres,
    ])
  })

  it('combine une vue et un filtre de catégorie', () => {
    expect(filterItems(items, { view: 'a-prendre', me: 'p-alice', categoryId: boissons.id })).toEqual([jusLibre])
  })

  it('« Tout » sans catégorie renvoie tous les éléments', () => {
    expect(filterItems(items, { view: 'tout', me: 'p-alice', categoryId: null })).toEqual(items)
  })
})

describe('progress', () => {
  it('compte un élément comme pris dès qu’il a un participant', () => {
    expect(progress([item('a', { assignees: ['p-bob'] }), item('b'), item('c', { assignees: ['p-a', 'p-b'] })])).toEqual({
      taken: 2,
      total: 3,
      remaining: 1,
      ratio: 2 / 3,
    })
  })

  it('donne 0 sur une liste vide', () => {
    expect(progress([])).toEqual({ taken: 0, total: 0, remaining: 0, ratio: 0 })
  })
})

describe('nextPaletteIndex', () => {
  it('prend la couleur suivante et reboucle sur la palette', () => {
    expect(nextPaletteIndex(0)).toBe(0)
    expect(nextPaletteIndex(4)).toBe(4)
    expect(nextPaletteIndex(6)).toBe(0)
    expect(nextPaletteIndex(7)).toBe(1)
  })
})

describe('hueToColor', () => {
  it('fixe saturation et luminosité pour garder le texte blanc lisible', () => {
    expect(hueToColor(245)).toBe('hsl(245 62% 42%)')
  })
})
