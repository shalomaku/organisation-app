import { FieldError, Input, Label, TextField as AriaTextField } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'
import { useFieldContext, useFieldError } from '#/components/form-context'

type TextFieldProps = {
  label: string
  optional?: boolean
  placeholder?: string
  autoFocus?: boolean
  size?: 'md' | 'lg'
  onBlur?: () => void
}

export const inputClassName =
  'h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-4 text-body font-medium text-ink outline-none placeholder:text-ink-muted/70 focus:border-accent focus:inset-ring focus:inset-ring-accent invalid:border-danger'

export function TextField({ label, optional, placeholder, autoFocus, size = 'md', onBlur }: TextFieldProps) {
  const field = useFieldContext<string>()
  const error = useFieldError()

  return (
    <AriaTextField
      name={field.name}
      value={field.state.value}
      onChange={field.handleChange}
      onBlur={() => {
        field.handleBlur()
        onBlur?.()
      }}
      isInvalid={error !== undefined}
      autoFocus={autoFocus}
      className="flex flex-col gap-2"
    >
      <Label className={size === 'lg' ? 'text-body font-semibold' : 'text-label font-semibold'}>
        {label} {optional && <span className="font-normal text-ink-muted">(optionnel)</span>}
      </Label>
      <Input placeholder={placeholder} className={twMerge(inputClassName, size === 'lg' && 'h-12 text-base')} />
      <FieldError className="text-label text-danger">{error}</FieldError>
    </AriaTextField>
  )
}
