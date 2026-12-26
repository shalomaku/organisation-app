import { createFileRoute } from '@tanstack/react-router'
import { CreateEventForm } from '#/features/events/CreateEventForm'

export const Route = createFileRoute('/')({
  component: CreateEventForm,
})
