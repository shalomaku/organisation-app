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

export const PALETTE_SIZE = 6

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

export function progress(items: Item[]) {
  const taken = items.filter((item) => item.assignees.length > 0).length
  return {
    taken,
    total: items.length,
    remaining: items.length - taken,
    ratio: items.length === 0 ? 0 : taken / items.length,
  }
}

export function nextPaletteIndex(existingCount: number) {
  return existingCount % PALETTE_SIZE
}

// Saturation et luminosité fixes : le texte blanc posé sur la couleur reste lisible.
export function hueToColor(hue: number) {
  return `hsl(${hue} 62% 42%)`
}
