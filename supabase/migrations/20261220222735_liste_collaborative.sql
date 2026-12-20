-- Liste collaborative : événements, participants, catégories, éléments.
-- L'accès repose sur la RLS : un utilisateur (session anonyme) ne voit que les
-- événements dont il est membre via event_members. Les seules écritures qui
-- franchissent cette frontière passent par des fonctions security definer.

create schema if not exists private;

-- Tables ---------------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80 and name = trim(name)),
  starts_on date not null,
  ends_on date check (ends_on >= starts_on),
  hue smallint not null check (hue between 0 and 359),
  emoji text not null check (char_length(emoji) between 1 and 16),
  created_by uuid,
  created_at timestamptz not null default now()
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80 and name = trim(name)),
  color smallint not null check (color >= 0),
  created_at timestamptz not null default now(),
  unique (id, event_id)
);

create unique index participants_event_name_key
  on public.participants (event_id, lower(name));

alter table public.events
  add constraint events_created_by_fkey
  foreign key (created_by, id) references public.participants (id, event_id);

-- Un appareil (auth.uid()) incarne un participant ; plusieurs appareils peuvent
-- incarner le même participant.
create table public.event_members (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  participant_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id),
  foreign key (participant_id, event_id)
    references public.participants (id, event_id) on delete cascade
);

create index event_members_user_id_idx on public.event_members (user_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80 and name = trim(name)),
  color smallint not null check (color >= 0),
  created_at timestamptz not null default now(),
  unique (id, event_id)
);

create unique index categories_event_name_key
  on public.categories (event_id, lower(name));

create table public.items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category_id uuid,
  title text not null check (char_length(title) between 1 and 80 and title = trim(title)),
  quantity text check (char_length(quantity) between 1 and 40),
  note text check (char_length(note) between 1 and 500),
  created_by uuid not null,
  created_at timestamptz not null default now(),
  unique (id, event_id),
  foreign key (category_id, event_id)
    references public.categories (id, event_id) on delete set null (category_id),
  foreign key (created_by, event_id)
    references public.participants (id, event_id) on delete cascade
);

create index items_event_id_idx on public.items (event_id);

-- La clé primaire ne contient pas event_id : les DELETE Realtime diffusent la
-- clé primaire à tous les abonnés, membres ou non.
create table public.item_assignees (
  item_id uuid not null,
  participant_id uuid not null,
  event_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (item_id, participant_id),
  foreign key (item_id, event_id) references public.items (id, event_id) on delete cascade,
  foreign key (participant_id, event_id)
    references public.participants (id, event_id) on delete cascade
);

create index item_assignees_event_id_idx on public.item_assignees (event_id);

-- Appartenance ---------------------------------------------------------------

create function private.my_event_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select event_id from public.event_members where user_id = (select auth.uid())
$$;

create function private.my_participant_id(p_event_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select participant_id
  from public.event_members
  where user_id = (select auth.uid()) and event_id = p_event_id
$$;

revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;

-- RLS et droits --------------------------------------------------------------

alter table public.events enable row level security;
alter table public.participants enable row level security;
alter table public.event_members enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.item_assignees enable row level security;

-- Supabase accorde par défaut tous les droits sur les nouvelles tables à anon et
-- authenticated : on repart de zéro, puis on n'ouvre que le nécessaire.
revoke all on public.events, public.participants, public.event_members,
  public.categories, public.items, public.item_assignees
  from anon, authenticated;

grant select on public.events, public.participants, public.event_members to authenticated;
grant select, insert (event_id, name, color), update (name), delete on public.categories to authenticated;
grant select,
  insert (event_id, category_id, title, quantity, note, created_by),
  update (category_id, title, quantity, note),
  delete
  on public.items to authenticated;
grant select, insert (item_id, participant_id, event_id), delete on public.item_assignees to authenticated;

create policy "Membres : lecture" on public.events
  for select to authenticated
  using (id in (select private.my_event_ids()));

create policy "Membres : lecture" on public.participants
  for select to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : lecture" on public.event_members
  for select to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : lecture" on public.categories
  for select to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : ajout" on public.categories
  for insert to authenticated
  with check (event_id in (select private.my_event_ids()));

create policy "Membres : modification" on public.categories
  for update to authenticated
  using (event_id in (select private.my_event_ids()))
  with check (event_id in (select private.my_event_ids()));

create policy "Membres : suppression" on public.categories
  for delete to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : lecture" on public.items
  for select to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : ajout en leur nom" on public.items
  for insert to authenticated
  with check (
    event_id in (select private.my_event_ids())
    and created_by = (select private.my_participant_id(event_id))
  );

create policy "Membres : modification" on public.items
  for update to authenticated
  using (event_id in (select private.my_event_ids()))
  with check (event_id in (select private.my_event_ids()));

create policy "Membres : suppression" on public.items
  for delete to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : lecture" on public.item_assignees
  for select to authenticated
  using (event_id in (select private.my_event_ids()));

create policy "Membres : ajout" on public.item_assignees
  for insert to authenticated
  with check (event_id in (select private.my_event_ids()));

create policy "Membres : suppression" on public.item_assignees
  for delete to authenticated
  using (event_id in (select private.my_event_ids()));

-- RPC ------------------------------------------------------------------------

create function public.create_event(
  p_name text,
  p_starts_on date,
  p_hue integer,
  p_emoji text,
  p_participant_name text,
  p_categories jsonb,
  p_ends_on date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_event_id uuid;
  v_participant_id uuid;
begin
  if v_user_id is null then
    raise exception 'Session requise' using errcode = '42501';
  end if;

  insert into public.events (name, starts_on, ends_on, hue, emoji)
  values (trim(p_name), p_starts_on, p_ends_on, p_hue, p_emoji)
  returning id into v_event_id;

  insert into public.participants (event_id, name, color)
  values (v_event_id, trim(p_participant_name), 0)
  returning id into v_participant_id;

  update public.events set created_by = v_participant_id where id = v_event_id;

  insert into public.event_members (event_id, user_id, participant_id)
  values (v_event_id, v_user_id, v_participant_id);

  -- p_categories : [{"name": "Boissons", "color": 1}, ...], couleur choisie à l'écran de création.
  insert into public.categories (event_id, name, color)
  select v_event_id, trim(category ->> 'name'), (category ->> 'color')::smallint
  from jsonb_array_elements(coalesce(p_categories, '[]'::jsonb)) as category;

  return v_event_id;
end;
$$;

-- Aperçu montré à un non-membre qui a le lien : de quoi reconnaître l'événement
-- et choisir son nom, sans les éléments eux-mêmes.
create function public.get_event_invite(p_event_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', event.id,
    'name', event.name,
    'starts_on', event.starts_on,
    'ends_on', event.ends_on,
    'hue', event.hue,
    'emoji', event.emoji,
    'inviter', (select name from public.participants where id = event.created_by),
    'participants', coalesce(
      (
        select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'color', p.color) order by p.created_at)
        from public.participants p
        where p.event_id = event.id
      ),
      '[]'::jsonb
    ),
    'item_count', (select count(*) from public.items where event_id = event.id)
  )
  from public.events event
  where event.id = p_event_id
$$;

create function public.join_event(p_event_id uuid, p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_participant_id uuid;
begin
  if v_user_id is null then
    raise exception 'Session requise' using errcode = '42501';
  end if;

  select participant_id into v_participant_id
  from public.event_members
  where event_id = p_event_id and user_id = v_user_id;
  if found then
    return v_participant_id;
  end if;

  if not exists (select 1 from public.events where id = p_event_id) then
    raise exception 'Événement introuvable' using errcode = 'P0002';
  end if;

  -- Une violation de participants_event_name_key (23505) signale un prénom déjà pris.
  insert into public.participants (event_id, name, color)
  values (
    p_event_id,
    trim(p_name),
    (select count(*) from public.participants where event_id = p_event_id)::smallint
  )
  returning id into v_participant_id;

  insert into public.event_members (event_id, user_id, participant_id)
  values (p_event_id, v_user_id, v_participant_id);

  return v_participant_id;
end;
$$;

create function public.claim_participant(p_event_id uuid, p_participant_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Session requise' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.participants where id = p_participant_id and event_id = p_event_id
  ) then
    raise exception 'Participant introuvable' using errcode = 'P0002';
  end if;

  insert into public.event_members (event_id, user_id, participant_id)
  values (p_event_id, v_user_id, p_participant_id)
  on conflict (event_id, user_id) do update set participant_id = excluded.participant_id;
end;
$$;

-- Crée un élément et ses participants dans une seule transaction, sous la RLS
-- de l'appelant.
create function public.add_item(
  p_event_id uuid,
  p_title text,
  p_participant_ids uuid[],
  p_category_id uuid default null,
  p_quantity text default null,
  p_note text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item_id uuid;
begin
  insert into public.items (event_id, category_id, title, quantity, note, created_by)
  values (
    p_event_id,
    p_category_id,
    trim(p_title),
    nullif(trim(p_quantity), ''),
    nullif(trim(p_note), ''),
    (select private.my_participant_id(p_event_id))
  )
  returning id into v_item_id;

  insert into public.item_assignees (item_id, participant_id, event_id)
  select v_item_id, participant_id, p_event_id
  from unnest(coalesce(p_participant_ids, '{}')) as participant_id;

  return v_item_id;
end;
$$;

revoke all on function
  public.create_event(text, date, integer, text, text, jsonb, date),
  public.get_event_invite(uuid),
  public.join_event(uuid, text),
  public.claim_participant(uuid, uuid),
  public.add_item(uuid, text, uuid[], uuid, text, text)
  from public, anon;

grant execute on function
  public.create_event(text, date, integer, text, text, jsonb, date),
  public.get_event_invite(uuid),
  public.join_event(uuid, text),
  public.claim_participant(uuid, uuid),
  public.add_item(uuid, text, uuid[], uuid, text, text)
  to authenticated;

-- Temps réel -----------------------------------------------------------------

alter publication supabase_realtime
  add table public.participants, public.categories, public.items, public.item_assignees;
