import { cva, type VariantProps } from 'class-variance-authority'
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'

const button = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 pressed:opacity-85 disabled:cursor-default disabled:opacity-60 pending:opacity-70',
  {
    variants: {
      variant: {
        primary: 'h-14 rounded-2xl bg-ink px-5 text-base font-semibold text-white',
        secondary: 'h-10 rounded-control border border-line bg-surface px-3.5 text-sm font-semibold text-ink',
        danger: 'h-13 rounded-2xl border border-danger-line bg-danger-soft px-5 text-body font-semibold text-danger',
        ghost: 'size-11 rounded-xl text-ink-muted',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
)

type ButtonProps = Omit<AriaButtonProps, 'className'> & VariantProps<typeof button> & { className?: string }

export function Button({ variant, className, ...props }: ButtonProps) {
  return <AriaButton {...props} className={twMerge(button({ variant }), className)} />
}
