import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Checkbox, ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { twMerge } from 'tailwind-merge'
import { Avatar, AvatarStack } from '#/components/ui/Avatar'
import { Button } from '#/components/ui/Button'
import { notify } from '#/components/ui/toasts'
import { eventQueryKey, eventQueryOptions, type Participant } from '#/features/events/api'
import { AddCategory } from '#/features/events/AddCategory'
import { categoryIcon, paletteClasses, UNCATEGORIZED_ICON } from '#/features/events/categories'
import { useEventRealtime } from '#/features/events/realtime'
import {
  filterItems,
  formatEventDates,
  groupItems,
  hueToColor,
  progress,
  splitChecked,
  type Category,
  type Item,
  type View,
} from '#/features/events/domain'
import { setChecked, setParticipation } from '#/features/items/api'
import { AddItemPanel, ItemDetailPanel } from '#/features/items/ItemEditor'

const VIEWS: { id: View; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'mine', label: 'Mes éléments' },
  { id: 'unclaimed', label: 'À prendre' },
]

const ALL_CATEGORIES = 'all'

type Filters = { view: View; categoryId: string | null }

export function EventPage({
  eventId,
  userId,
  element,
  filters,
}: {
  eventId: string
  userId: string
  element?: string
  filters: Filters
}) {
  const { data } = useSuspenseQuery(eventQueryOptions(eventId, userId))
  useEventRealtime(eventId)
  const navigate = useNavigate()
  const setView = (view: View) => navigate({ to: '.', search: (prev) => ({ ...prev, view }), replace: true })
  const setCategory = (categoryId: string | null) =>
    navigate({ to: '.', search: (prev) => ({ ...prev, category: categoryId ?? undefined }), replace: true })

  const { event, participants, categories, items, me, checkedItemIds } = data
  const myName = participants.find((participant) => participant.id === me)?.name
  const stats = progress(items)
  const visible = filterItems(items, { ...filters, me })
  const participantsById = new Map(participants.map((participant) => [participant.id, participant]))

  const closeEditor = () => navigate({ to: '.', search: ({ element: _, ...prev }) => prev })
  const editorContext = { eventId, categories, participants, onClose: closeEditor }
  const editedItem = items.find((item) => item.id === element)

  const subtitle = `${formatEventDates(event.starts_on, event.ends_on)} · ${participants.length} participant${participants.length > 1 ? 's' : ''}`

  return (
    <div className="min-h-dvh pb-24 lg:pb-10">
      <header className="border-b border-line bg-surface">
        {/* Mobile */}
        <div className="flex flex-col gap-4 px-5 pt-5 pb-3 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-xl text-2xl"
              style={{ background: hueToColor(event.hue) }}
            >
              {event.emoji}
            </span>
            <div className="flex items-center gap-2">
              <AvatarStack people={participants} ringClassName="border-surface" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-title font-bold tracking-tight">{event.name}</h1>
            <p className="m-0 text-sm text-ink-muted">{subtitle}</p>
            {myName && <p className="m-0 text-label text-ink-muted">Tu es {myName}</p>}
          </div>
          <Progress stats={stats} />
          <ToggleButtonGroup
            aria-label="Vue"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[filters.view]}
            onSelectionChange={(keys) => setView([...keys][0] as View)}
            className="grid grid-cols-3 gap-1 rounded-xl bg-subtle p-1"
          >
            {VIEWS.map((view) => (
              <ToggleButton
                key={view.id}
                id={view.id}
                className="h-9 cursor-pointer rounded-lg text-label font-medium text-ink-muted focus-ring selected:bg-surface selected:font-semibold selected:text-ink selected:shadow-raised"
              >
                {view.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>

        {/* Ordinateur */}
        <div className="mx-auto hidden max-w-page flex-wrap items-center gap-4 px-6 py-4 lg:flex">
          <span
            aria-hidden
            className="flex size-12 items-center justify-center rounded-card text-title"
            style={{ background: hueToColor(event.hue) }}
          >
            {event.emoji}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="m-0 font-display text-2xl font-bold tracking-tight">{event.name}</h1>
            <span className="text-sm text-ink-muted">
              {subtitle}
              {myName && ` · Tu es ${myName}`}
            </span>
          </div>
          <AvatarStack people={participants} ringClassName="border-surface" />
          <Link
            to="."
            search={(prev) => ({ ...prev, element: 'new' })}
            className="inline-flex h-10 items-center gap-2 rounded-control bg-ink px-4 text-sm font-semibold text-white focus-ring"
          >
            <Plus className="size-4" strokeWidth={2.4} aria-hidden />
            Ajouter un élément
          </Link>
        </div>
      </header>

      {/* Filtres de catégorie, mobile */}
      <div className="flex gap-2 overflow-x-auto px-5 py-3 scrollbar-none lg:hidden">
        <CategoryFilter
          categories={categories}
          value={filters.categoryId}
          onChange={setCategory}
          variant="chips"
        />
        <AddCategory eventId={eventId} categories={categories} variant="chip" />
      </div>

      <div className="mx-auto flex max-w-page items-start gap-6 lg:px-6 lg:pt-6">
        {/* Barre latérale, ordinateur */}
        <nav aria-label="Filtres" className="hidden w-sidebar shrink-0 flex-col gap-5 lg:flex">
          <div className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
            <Progress stats={stats} stacked />
          </div>
          <SideSection label="Vue">
            <ToggleButtonGroup
              aria-label="Vue"
              selectionMode="single"
              disallowEmptySelection
              orientation="vertical"
              selectedKeys={[filters.view]}
              onSelectionChange={(keys) => setView([...keys][0] as View)}
              className="flex flex-col gap-1"
            >
              {VIEWS.map((view) => (
                <ToggleButton
                  key={view.id}
                  id={view.id}
                  className="h-10 cursor-pointer rounded-control px-3 text-left text-sm font-medium focus-ring selected:bg-accent-soft selected:font-semibold selected:text-accent"
                >
                  {view.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </SideSection>
          <SideSection label="Catégories">
            <CategoryFilter
              categories={categories}
              items={items}
              value={filters.categoryId}
              onChange={setCategory}
              variant="list"
            />
            <AddCategory eventId={eventId} categories={categories} variant="row" />
          </SideSection>
        </nav>

        <main className="flex min-w-0 flex-1 flex-col gap-5 px-5 pt-1 lg:gap-6 lg:px-0 lg:pt-0">
          <ItemGroups
            eventId={eventId}
            items={visible}
            categories={categories}
            participantsById={participantsById}
            me={me}
            checkedItemIds={filters.view === 'mine' ? checkedItemIds : undefined}
          />
        </main>

        {element === 'new' && <AddItemPanel {...editorContext} defaultCategoryId={filters.categoryId} />}
        {editedItem && <ItemDetailPanel key={editedItem.id} {...editorContext} item={editedItem} />}
      </div>

      <Link
        to="."
        search={(prev) => ({ ...prev, element: 'new' })}
        className="fixed right-5 bottom-7 inline-flex h-14 items-center gap-2 rounded-full bg-ink px-6 text-body font-semibold text-white shadow-fab focus-ring lg:hidden"
      >
        <Plus className="size-5" strokeWidth={2.4} aria-hidden />
        Ajouter
      </Link>
    </div>
  )
}

function Progress({ stats, stacked = false }: { stats: ReturnType<typeof progress>; stacked?: boolean }) {
  const taken = (
    <span className="text-label text-ink-muted">
      <b className="text-ink">{stats.taken}</b> sur {stats.total} éléments pris
    </span>
  )
  const remaining = <span className="text-label font-semibold text-todo">{stats.remaining} à prendre</span>
  const bar = (
    <div
      role="progressbar"
      aria-label="Éléments pris"
      aria-valuemin={0}
      aria-valuemax={stats.total}
      aria-valuenow={stats.taken}
      className="h-2 overflow-hidden rounded-full bg-track"
    >
      <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${stats.ratio * 100}%` }} />
    </div>
  )

  if (stacked) {
    return (
      <>
        {taken}
        {bar}
        {remaining}
      </>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between">
        {taken}
        {remaining}
      </div>
      {bar}
    </div>
  )
}

function SideSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="px-3 pb-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">{label}</span>
      {children}
    </div>
  )
}

function CategoryFilter({
  categories,
  items,
  value,
  onChange,
  variant,
}: {
  categories: Category[]
  items?: Item[]
  value: string | null
  onChange: (categoryId: string | null) => void
  variant: 'chips' | 'list'
}) {
  if (categories.length === 0) return null

  const options = [{ id: ALL_CATEGORIES, name: 'Toutes', dot: 'bg-ink-faint' }].concat(
    categories.map((category) => ({ id: category.id, name: category.name, dot: paletteClasses(category.color).solid })),
  )

  return (
    <ToggleButtonGroup
      aria-label="Catégorie"
      selectionMode="single"
      disallowEmptySelection
      orientation={variant === 'list' ? 'vertical' : 'horizontal'}
      selectedKeys={[value ?? ALL_CATEGORIES]}
      onSelectionChange={(keys) => {
        const [key] = keys
        onChange(key === ALL_CATEGORIES ? null : String(key))
      }}
      className={variant === 'list' ? 'flex flex-col gap-1' : 'flex gap-2'}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.id}
          id={option.id}
          className={
            variant === 'list'
              ? 'flex h-10 cursor-pointer items-center gap-3 rounded-control px-3 text-sm font-medium focus-ring selected:bg-surface selected:font-semibold ring-inset selected:ring-1 selected:ring-line'
              : 'flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-label font-medium focus-ring selected:border-ink selected:bg-ink selected:font-semibold selected:text-white'
          }
        >
          <span aria-hidden className={twMerge('rounded-full', variant === 'list' ? 'size-3' : 'size-2', option.dot)} />
          <span className={variant === 'list' ? 'flex-1 text-left' : ''}>{option.name}</span>
          {items && (
            <span className="text-label font-medium text-ink-muted">
              {option.id === ALL_CATEGORIES ? items.length : items.filter((item) => item.category_id === option.id).length}
            </span>
          )}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}

function ItemGroups({
  eventId,
  items,
  categories,
  participantsById,
  me,
  checkedItemIds,
}: {
  eventId: string
  items: Item[]
  categories: Category[]
  participantsById: Map<string, Participant>
  me: string
  // Fourni dans « Mes éléments » seulement : chaque ligne y a sa case « Prêt ».
  checkedItemIds?: string[]
}) {
  if (items.length === 0) {
    return <p className="mt-10 text-center text-sm text-ink-muted">Rien ici pour l’instant.</p>
  }

  const rows = (list: Item[]) => (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {list.map((item) => (
        <ItemRow
          key={item.id}
          eventId={eventId}
          item={item}
          participantsById={participantsById}
          me={me}
          checked={checkedItemIds?.includes(item.id)}
        />
      ))}
    </ul>
  )

  const byCategory = (list: Item[]) => {
    const grouped = groupItems(list, categories)
    if (grouped.kind === 'flat') return rows(grouped.items)
    return grouped.groups.map(({ category, items: groupItems }) => {
      const Icon = category ? categoryIcon(category.name) : UNCATEGORIZED_ICON
      const colors = category ? paletteClasses(category.color) : { soft: 'bg-track', text: 'text-ink-muted' }
      const name = category?.name ?? 'Sans catégorie'
      return (
        <section key={category?.id ?? 'uncategorized'} aria-label={name} className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className={twMerge('flex size-8 items-center justify-center rounded-control lg:size-7 lg:rounded-lg', colors.soft, colors.text)}>
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="m-0 text-body font-bold lg:text-base">{name}</h2>
            <span className="text-label text-ink-muted">{groupItems.length}</span>
          </div>
          {rows(groupItems)}
        </section>
      )
    })
  }

  if (!checkedItemIds) return byCategory(items)

  const { todo, done } = splitChecked(items, checkedItemIds)
  return (
    <>
      <p className="m-0 text-label text-ink-muted" aria-live="polite">
        <b className="text-ink">{done.length}</b> sur {items.length} prêts
      </p>
      {todo.length === 0 ? <p className="m-0 text-sm font-semibold text-success">Tout est prêt de ton côté.</p> : byCategory(todo)}
      {done.length > 0 && (
        <section aria-label="Prêts" className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-control bg-track text-success lg:size-7 lg:rounded-lg">
              <Check className="size-5" strokeWidth={3} aria-hidden />
            </span>
            <h2 className="m-0 text-body font-bold lg:text-base">Prêts</h2>
            <span className="text-label text-ink-muted">{done.length}</span>
          </div>
          {rows(done)}
        </section>
      )}
    </>
  )
}

function ItemRow({
  eventId,
  item,
  participantsById,
  me,
  checked,
}: {
  eventId: string
  item: Item
  participantsById: Map<string, Participant>
  me: string
  checked?: boolean
}) {
  const queryClient = useQueryClient()
  const mine = item.assignees.includes(me)
  const check = useMutation({
    mutationFn: (isChecked: boolean) => setChecked({ eventId, itemId: item.id, participantId: me, checked: isChecked }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) }),
    onError: (error) => {
      console.error(error)
      notify('Ta coche n’a pas pu être enregistrée. Réessaie.', 'error')
    },
  })
  const toggle = useMutation({
    mutationFn: () => setParticipation({ eventId, itemId: item.id, participantId: me, participating: !mine }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventQueryKey(eventId) }),
    onError: (error) => {
      console.error(error)
      notify('Ta participation n’a pas pu être enregistrée. Réessaie.', 'error')
    },
  })
  const people = item.assignees.flatMap((id) => participantsById.get(id) ?? [])

  return (
    <li className="relative flex items-center gap-3 rounded-card border border-line bg-surface py-3 pr-3 pl-4 hover:border-line-strong lg:rounded-xl lg:py-3 lg:pl-4">
      {checked !== undefined && (
        <Checkbox
          isSelected={checked}
          onChange={(isChecked) => check.mutate(isChecked)}
          isDisabled={check.isPending}
          aria-label={`Prêt : ${item.title}`}
          className="group relative z-10 flex size-11 shrink-0 cursor-pointer items-center justify-center -my-2 -ml-2 outline-none"
        >
          <span className="flex size-6 items-center justify-center rounded-md border-2 border-line-strong bg-surface group-selected:border-success group-selected:bg-success group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2">
            <Check className="hidden size-4 text-white group-selected:block" strokeWidth={3} aria-hidden />
          </span>
        </Checkbox>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-4 lg:gap-y-2">
        <Link
          to="."
          search={(prev) => ({ ...prev, element: item.id })}
          className={twMerge(
            'text-body font-semibold text-ink no-underline outline-none after:absolute after:inset-0 after:rounded-inherit focus-visible:after:ring-2 focus-visible:after:ring-accent',
            checked && 'text-ink-muted line-through',
          )}
        >
          {item.title}
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-label text-ink-muted lg:gap-2">
          {item.quantity && <span className="rounded-md bg-subtle px-2 py-px font-semibold text-ink">{item.quantity}</span>}
          {people.length === 0 ? (
            <span className="font-medium text-todo">Personne pour l’instant</span>
          ) : (
            people.map((person) => (
              <span key={person.id} className="flex items-center gap-1">
                <Avatar name={person.name} color={person.color} size="sm" />
                {person.name}
              </span>
            ))
          )}
        </div>
      </div>
      <Button
        variant="secondary"
        onPress={() => toggle.mutate()}
        isPending={toggle.isPending}
        aria-pressed={mine}
        aria-label={mine ? `Je ne participe plus à ${item.title}` : `Je participe à ${item.title}`}
        className={twMerge(
          'relative z-10 h-9 shrink-0 gap-2 px-3 text-label',
          mine ? 'border-accent bg-accent text-white' : 'border-accent-line bg-accent-soft text-accent',
        )}
      >
        {mine && <Check className="size-4" strokeWidth={3} aria-hidden />}
        {mine ? 'C’est moi' : 'Je participe'}
      </Button>
    </li>
  )
}

export function EventPagePending() {
  return (
    <div aria-busy className="flex min-h-dvh flex-col">
      <div className="flex flex-col gap-3 border-b border-line bg-surface px-5 pt-5 pb-3">
        <div className="h-11 w-11 animate-pulse rounded-xl bg-line" />
        <div className="h-7 w-2/3 animate-pulse rounded-lg bg-line" />
        <div className="h-4 w-1/3 animate-pulse rounded-sm bg-line" />
      </div>
      <div className="flex flex-col gap-2 px-5 pt-5 lg:mx-auto lg:w-full lg:max-w-list">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-16 animate-pulse rounded-card bg-line" />
        ))}
      </div>
    </div>
  )
}

