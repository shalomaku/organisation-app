import { Check } from 'lucide-react'
import { ToggleButton, type ToggleButtonProps } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'
import { paletteClasses } from '#/features/events/categories'

type ChipProps = Omit<ToggleButtonProps, 'className' | 'children'> & {
  children: React.ReactNode
  // Index de palette : la puce sélectionnée prend la couleur de la catégorie.
  palette?: number
}

export function Chip({ palette, children, ...props }: ChipProps) {
  const colors =
    palette === undefined
      ? 'selected:border-accent selected:bg-accent-soft selected:text-ink selected:inset-ring-accent'
      : paletteClasses(palette).chipSelected

  return (
    <ToggleButton
      {...props}
      className={twMerge(
        'group inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-label font-medium text-ink-muted focus-ring selected:inset-ring selected:font-bold',
        colors,
      )}
    >
      {children}
      <Check className="hidden size-4 group-selected:block" strokeWidth={3} aria-hidden />
    </ToggleButton>
  )
}
