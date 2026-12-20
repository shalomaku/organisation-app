import {
  BedDouble,
  Car,
  CupSoda,
  Dices,
  List,
  Tag,
  Tent,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'

// Catégories proposées à la création, chacune avec sa couleur de palette.
export const SUGGESTED_CATEGORIES = [
  { name: 'Nourriture', color: 0, icon: UtensilsCrossed },
  { name: 'Boissons', color: 1, icon: CupSoda },
  { name: 'Matériel', color: 2, icon: Tent },
  { name: 'Jeux', color: 3, icon: Dices },
  { name: 'Transport', color: 4, icon: Car },
  { name: 'Couchage', color: 5, icon: BedDouble },
] as const

export const UNCATEGORIZED_ICON = List

export function categoryIcon(name: string): LucideIcon {
  const lowered = name.toLocaleLowerCase('fr')
  return SUGGESTED_CATEGORIES.find((category) => category.name.toLocaleLowerCase('fr') === lowered)?.icon ?? Tag
}

// Classes Tailwind écrites en entier pour que le compilateur les détecte.
const PALETTE = [
  { solid: 'bg-cat-0', text: 'text-cat-0', soft: 'bg-cat-0-soft', border: 'border-cat-0', chipSelected: 'selected:border-cat-0 selected:bg-cat-0-soft selected:text-cat-0 selected:inset-ring-cat-0' },
  { solid: 'bg-cat-1', text: 'text-cat-1', soft: 'bg-cat-1-soft', border: 'border-cat-1', chipSelected: 'selected:border-cat-1 selected:bg-cat-1-soft selected:text-cat-1 selected:inset-ring-cat-1' },
  { solid: 'bg-cat-2', text: 'text-cat-2', soft: 'bg-cat-2-soft', border: 'border-cat-2', chipSelected: 'selected:border-cat-2 selected:bg-cat-2-soft selected:text-cat-2 selected:inset-ring-cat-2' },
  { solid: 'bg-cat-3', text: 'text-cat-3', soft: 'bg-cat-3-soft', border: 'border-cat-3', chipSelected: 'selected:border-cat-3 selected:bg-cat-3-soft selected:text-cat-3 selected:inset-ring-cat-3' },
  { solid: 'bg-cat-4', text: 'text-cat-4', soft: 'bg-cat-4-soft', border: 'border-cat-4', chipSelected: 'selected:border-cat-4 selected:bg-cat-4-soft selected:text-cat-4 selected:inset-ring-cat-4' },
  { solid: 'bg-cat-5', text: 'text-cat-5', soft: 'bg-cat-5-soft', border: 'border-cat-5', chipSelected: 'selected:border-cat-5 selected:bg-cat-5-soft selected:text-cat-5 selected:inset-ring-cat-5' },
] as const

export function paletteClasses(color: number) {
  return PALETTE[color % PALETTE.length]
}
