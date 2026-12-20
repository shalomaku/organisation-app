import { parseDate } from '@internationalized/date'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  FieldError,
  Group,
  Heading,
  Label,
  Popover,
} from 'react-aria-components'
import { useFieldContext, useFieldError } from '#/components/form-context'

// La valeur du formulaire reste une date ISO (AAAA-MM-JJ), comme en base.
export function DateField({ label, optional }: { label: string; optional?: boolean }) {
  const field = useFieldContext<string | null>()
  const error = useFieldError()

  return (
    <DatePicker
      value={field.state.value ? parseDate(field.state.value) : null}
      onChange={(date) => field.handleChange(date ? date.toString() : null)}
      onBlur={field.handleBlur}
      isInvalid={error !== undefined}
      className="flex min-w-0 flex-col gap-2"
    >
      <Label className="text-label font-semibold">
        {label} {optional && <span className="font-normal text-ink-muted">(optionnel)</span>}
      </Label>
      <Group className="flex h-12 min-w-0 items-center rounded-xl border border-line bg-surface pl-4 focus-within:border-accent focus-within:inset-ring focus-within:inset-ring-accent invalid:border-danger">
        <DateInput className="flex flex-1 text-body font-medium">
          {(segment) => (
            <DateSegment
              segment={segment}
              className="rounded-sm px-1 tabular-nums outline-none placeholder-shown:text-ink-muted focus:bg-accent focus:text-white"
            />
          )}
        </DateInput>
        <Button
          aria-label="Ouvrir le calendrier"
          className="mr-1 flex size-10 items-center justify-center rounded-lg text-ink-muted focus-ring"
        >
          <ChevronRight className="size-4 rotate-90" aria-hidden />
        </Button>
      </Group>
      <FieldError className="text-label text-danger">{error}</FieldError>
      <Popover className="rounded-2xl border border-line bg-surface p-3 shadow-popover">
        <Dialog className="outline-none">
          <Calendar>
            <header className="flex items-center justify-between pb-2">
              <Button slot="previous" className="flex size-10 items-center justify-center rounded-lg focus-ring">
                <ChevronLeft className="size-4" aria-hidden />
              </Button>
              <Heading className="text-sm font-semibold capitalize" />
              <Button slot="next" className="flex size-10 items-center justify-center rounded-lg focus-ring">
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </header>
            <CalendarGrid className="text-sm">
              {(date) => (
                <CalendarCell
                  date={date}
                  className="flex size-10 items-center justify-center rounded-lg outline-none outside-month:text-ink-muted/40 hover:bg-bg focus-visible:ring-2 focus-visible:ring-accent selected:bg-accent selected:text-white"
                />
              )}
            </CalendarGrid>
          </Calendar>
        </Dialog>
      </Popover>
    </DatePicker>
  )
}
