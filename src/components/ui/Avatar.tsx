import { cva, type VariantProps } from 'class-variance-authority'
import { twMerge } from 'tailwind-merge'
import { paletteClasses } from '#/features/events/categories'
import { initial } from '#/features/events/domain'

const avatar = cva('inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white', {
  variants: {
    size: {
      sm: 'size-5 text-3xs',
      md: 'size-7 text-xs',
      lg: 'size-7.5 text-xs',
    },
  },
  defaultVariants: { size: 'md' },
})

type AvatarProps = VariantProps<typeof avatar> & { name: string; color: number; className?: string }

export function Avatar({ name, color, size, className }: AvatarProps) {
  return (
    <span aria-hidden className={twMerge(avatar({ size }), paletteClasses(color).solid, className)}>
      {initial(name)}
    </span>
  )
}

// Pile d'avatars de l'en-tête : les premiers participants, puis « +N ».
export function AvatarStack({ people, max = 3, ringClassName }: {
  people: { id: string; name: string; color: number }[]
  max?: number
  ringClassName: string
}) {
  const shown = people.slice(0, max)
  const rest = people.length - shown.length
  return (
    <span className="flex" aria-hidden>
      {shown.map((person, index) => (
        <Avatar
          key={person.id}
          name={person.name}
          color={person.color}
          size="lg"
          className={twMerge('border-2', ringClassName, index > 0 && '-ml-2')}
        />
      ))}
      {rest > 0 && (
        <span
          className={twMerge(
            '-ml-2 inline-flex size-7.5 items-center justify-center rounded-full border-2 bg-line text-2xs font-semibold text-ink',
            ringClassName,
          )}
        >
          +{rest}
        </span>
      )}
    </span>
  )
}
