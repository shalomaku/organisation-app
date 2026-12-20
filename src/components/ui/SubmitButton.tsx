import type { ReactNode } from 'react'
import { useFormContext } from '#/components/form-context'
import { Button } from '#/components/ui/Button'

// Désactivé pendant l'envoi : un double clic ne soumet qu'une fois.
export function SubmitButton({ children, className }: { children: ReactNode; className?: string }) {
  const form = useFormContext()
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button type="submit" isPending={isSubmitting} className={className}>
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}
