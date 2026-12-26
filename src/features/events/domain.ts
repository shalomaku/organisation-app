export type Category = { id: string; name: string; color: number }

export type Item = {
  id: string
  category_id: string | null
  title: string
  quantity: string | null
  note: string | null
  created_by: string
  created_at: string
  assignees: string[]
}

export type ItemGroup = { category: Category | null; items: Item[] }

export type GroupedItems = { kind: 'flat'; items: Item[] } | { kind: 'grouped'; groups: ItemGroup[] }

export type View = 'tout' | 'miens' | 'a-prendre'

const PALETTE_SIZE = 6

// Sans catégorie, la liste reste à plat ; dès qu'une catégorie existe, les éléments
// non classés vont dans un groupe « Sans catégorie » placé en dernier.
export function groupItems(items: Item[], categories: Category[]): GroupedItems {
  if (categories.length === 0) return { kind: 'flat', items }

  const groups: ItemGroup[] = categories.map((category) => ({
    category,
    items: items.filter((item) => item.category_id === category.id),
  }))
  groups.push({ category: null, items: items.filter((item) => item.category_id === null) })

  return { kind: 'grouped', groups: groups.filter((group) => group.items.length > 0) }
}

export function filterItems(
  items: Item[],
  { view, me, categoryId }: { view: View; me: string; categoryId: string | null },
): Item[] {
  return items.filter((item) => {
    if (categoryId !== null && item.category_id !== categoryId) return false
    if (view === 'miens') return item.assignees.includes(me)
    if (view === 'a-prendre') return item.assignees.length === 0
    return true
  })
}

// « Mes éléments » : les éléments que j'ai cochés passent dans une section « Prêts » en fin de liste.
export function splitChecked(items: Item[], checkedItemIds: string[]) {
  return {
    todo: items.filter((item) => !checkedItemIds.includes(item.id)),
    done: items.filter((item) => checkedItemIds.includes(item.id)),
  }
}

export function progress(items: Item[]) {
  const taken = items.filter((item) => item.assignees.length > 0).length
  return {
    taken,
    total: items.length,
    remaining: items.length - taken,
    ratio: items.length === 0 ? 0 : taken / items.length,
  }
}

export function nextPaletteIndex(usedColors: number[]) {
  const free = Array.from({ length: PALETTE_SIZE }, (_, index) => index).find((index) => !usedColors.includes(index))
  return free ?? usedColors.length % PALETTE_SIZE
}

// Saturation et luminosité fixes : le texte blanc posé sur la couleur reste lisible.
export function hueToColor(hue: number) {
  return `hsl(${hue}, 62%, 42%)`
}

const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

function localDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatEventDates(startsOn: string, endsOn: string | null) {
  if (endsOn === null || endsOn === startsOn) return dayMonth.format(localDate(startsOn))
  return dayMonth.formatRange(localDate(startsOn), localDate(endsOn))
}

export function initial(name: string) {
  const [first] = new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(name.trim())
  if (!first) throw new Error('Un nom vide n’a pas d’initiale')
  return first.segment.toLocaleUpperCase('fr')
}
