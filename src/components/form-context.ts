import { createFormHookContexts } from '@tanstack/react-form'

export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

// Premier message d'erreur à afficher sous un champ, une fois qu'il a été touché.
export function useFieldError() {
  const field = useFieldContext<unknown>()
  const { isTouched, errors } = field.state.meta
  if (!isTouched || errors.length === 0) return undefined
  const [error] = errors
  return typeof error === 'string' ? error : (error as { message: string }).message
}
