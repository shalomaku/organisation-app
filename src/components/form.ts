import { createFormHook } from '@tanstack/react-form'
import { fieldContext, formContext } from '#/components/form-context'
import { DateField } from '#/components/ui/DateField'
import { SubmitButton } from '#/components/ui/SubmitButton'
import { TextField } from '#/components/ui/TextField'

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, DateField },
  formComponents: { SubmitButton },
})
