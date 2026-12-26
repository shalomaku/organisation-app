-- Coches personnelles de « Mes éléments » : « ma part est prête ».
-- Une coche n'est visible et modifiable que par son auteur. Elle vit avec la
-- participation : se retirer d'un élément efface la coche.

create table public.item_checks (
  item_id uuid not null,
  participant_id uuid not null,
  event_id uuid not null,
  checked_at timestamptz not null default now(),
  primary key (item_id, participant_id),
  foreign key (item_id, participant_id)
    references public.item_assignees (item_id, participant_id) on delete cascade,
  foreign key (participant_id, event_id)
    references public.participants (id, event_id) on delete cascade
);

create index item_checks_event_id_idx on public.item_checks (event_id);

alter table public.item_checks enable row level security;

revoke all on public.item_checks from anon, authenticated;
grant select, insert (item_id, participant_id, event_id), delete on public.item_checks to authenticated;

create policy "Auteur : lecture" on public.item_checks
  for select to authenticated
  using (participant_id = (select private.my_participant_id(event_id)));

create policy "Auteur : ajout" on public.item_checks
  for insert to authenticated
  with check (participant_id = (select private.my_participant_id(event_id)));

create policy "Auteur : suppression" on public.item_checks
  for delete to authenticated
  using (participant_id = (select private.my_participant_id(event_id)));

-- Synchronise les coches entre les appareils de leur auteur ; la RLS filtre les autres membres.
alter publication supabase_realtime add table public.item_checks;
