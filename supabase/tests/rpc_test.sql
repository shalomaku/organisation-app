begin;
create extension if not exists pgtap with schema extensions;
select plan(25);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', 'alice@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', 'bob@test.local'),
  ('00000000-0000-0000-0000-00000000000c', 'authenticated', 'authenticated', 'carol@test.local'),
  ('00000000-0000-0000-0000-00000000000e', 'authenticated', 'authenticated', 'eve@test.local');

-- Un événement étranger, pour les tentatives croisées.
insert into public.events (id, name, starts_on, hue, emoji) values
  ('10000000-0000-0000-0000-000000000009', 'Autre', '2027-03-01', 100, '🎉');
insert into public.participants (id, event_id, name, color) values
  ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000009', 'Zoé', 0);

-- Les identifiants produits par les RPC sont gardés dans des réglages de session,
-- lisibles quel que soit le rôle courant.

-- create_event ----------------------------------------------------------------

set local role anon;
select throws_ok(
  $$select public.create_event('X', '2027-01-10', 0, '🎉', 'Anon', '[]')$$,
  '42501', null, 'anon ne peut pas créer d''événement'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select set_config(
  'test.event_id',
  public.create_event('Week-end', '2027-01-10', 245, '🏔️', ' Alice ', '[{"name": "Boissons", "color": 1}, {"name": "Transport", "color": 4}]', '2027-01-12')::text,
  true
);
select set_config(
  'test.empty_event_id',
  public.create_event('Sans catégorie', '2027-01-10', 0, '⛺', 'Alice', '[]')::text,
  true
);

select throws_ok(
  $$select public.create_event('Week-end', '2027-01-10', 245, '🏔️', 'Alice', '[]', '2027-01-09')$$,
  '23514', null, 'create_event refuse une fin avant le début'
);
select throws_ok(
  $$select public.create_event('   ', '2027-01-10', 245, '🏔️', 'Alice', '[]')$$,
  '23514', null, 'create_event refuse un nom vide'
);
select throws_ok(
  format($$select public.create_event(%L, '2027-01-10', 245, '🏔️', 'Alice', '[]')$$, repeat('a', 81)),
  '23514', null, 'create_event refuse un nom de plus de 80 caractères'
);
reset role;

select set_config(
  'test.alice_id',
  (select created_by from public.events where id = current_setting('test.event_id')::uuid)::text,
  true
);

select is(
  (select name from public.participants where id = (select created_by from public.events where id = current_setting('test.event_id')::uuid)),
  'Alice',
  'create_event crée le participant créateur, prénom nettoyé'
);
select is(
  (select count(*)::int from public.event_members where event_id = current_setting('test.event_id')::uuid and user_id = '00000000-0000-0000-0000-00000000000a'),
  1,
  'create_event rend le créateur membre'
);
select results_eq(
  format('select name, color from public.categories where event_id = %L order by color', current_setting('test.event_id')),
  $$values ('Boissons', 1::smallint), ('Transport', 4::smallint)$$,
  'create_event crée exactement les catégories passées'
);
select is(
  (select count(*)::int from public.categories where event_id = current_setting('test.empty_event_id')::uuid),
  0,
  'create_event sans catégorie n''en crée aucune'
);

-- get_event_invite ------------------------------------------------------------

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);

select is(
  public.get_event_invite(current_setting('test.event_id')::uuid) ->> 'name',
  'Week-end',
  'get_event_invite donne l''aperçu à un non-membre'
);
select is(
  public.get_event_invite(current_setting('test.event_id')::uuid) ->> 'inviter',
  'Alice',
  'l''aperçu indique qui invite'
);
select is(
  public.get_event_invite('10000000-0000-0000-0000-0000000000ff'),
  null,
  'get_event_invite ne renvoie rien pour un identifiant inconnu'
);

-- join_event ------------------------------------------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select set_config('test.bob_id', public.join_event(current_setting('test.event_id')::uuid, 'Bob')::text, true);

select is((select count(*)::int from public.events), 1, 'après avoir rejoint, Bob lit l''événement');
select is(
  public.join_event(current_setting('test.event_id')::uuid, 'Bob')::text,
  current_setting('test.bob_id'),
  'rejoindre une seconde fois renvoie le même participant'
);
select is(
  (select count(*)::int from public.event_members where user_id = '00000000-0000-0000-0000-00000000000b'),
  1,
  'rejoindre une seconde fois ne crée pas de doublon d''appartenance'
);

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select throws_ok(
  format($$select public.join_event(%L, 'alice')$$, current_setting('test.event_id')),
  '23505', null, 'join_event refuse un prénom déjà pris, sans tenir compte de la casse'
);
select throws_ok(
  $$select public.join_event('10000000-0000-0000-0000-0000000000ff', 'Carol')$$,
  'P0002', null, 'join_event refuse un événement inconnu'
);

-- claim_participant -----------------------------------------------------------

select lives_ok(
  format(
    $$select public.claim_participant(%L, %L)$$,
    current_setting('test.event_id'),
    current_setting('test.alice_id')
  ),
  'un nouvel appareil peut revendiquer un participant existant'
);
reset role;
select is(
  (select p.name from public.event_members m join public.participants p on p.id = m.participant_id
   where m.user_id = '00000000-0000-0000-0000-00000000000c' and m.event_id = current_setting('test.event_id')::uuid),
  'Alice',
  'l''appareil revendiqué agit comme Alice'
);
select is(
  (select count(*)::int from public.event_members where user_id = '00000000-0000-0000-0000-00000000000a' and event_id = current_setting('test.event_id')::uuid),
  1,
  'le premier appareil d''Alice garde son accès'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);
select throws_ok(
  format($$select public.claim_participant(%L, '20000000-0000-0000-0000-000000000009')$$, current_setting('test.event_id')),
  'P0002', null, 'claim_participant refuse un participant d''un autre événement'
);
reset role;
select is(
  (select count(*)::int from public.event_members where user_id = '00000000-0000-0000-0000-00000000000e'),
  0,
  'une revendication refusée ne crée aucune appartenance'
);

-- add_item --------------------------------------------------------------------

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select set_config(
  'test.item_id',
  public.add_item(current_setting('test.event_id')::uuid, 'Charbon', array[current_setting('test.bob_id')::uuid], null, '2 sacs', '  ')::text,
  true
);
select throws_ok(
  format($$select public.add_item(%L, 'Croisé', array['20000000-0000-0000-0000-000000000009'::uuid])$$, current_setting('test.event_id')),
  '23503', null, 'add_item refuse un participant d''un autre événement'
);

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);
select throws_ok(
  format($$select public.add_item(%L, 'Intrus', '{}')$$, current_setting('test.event_id')),
  null, null, 'add_item refuse un non-membre'
);
reset role;

select results_eq(
  format(
    $$select i.title, i.quantity, i.note, i.created_by::text, a.participant_id::text
      from public.items i join public.item_assignees a on a.item_id = i.id where i.id = %L$$,
    current_setting('test.item_id')
  ),
  format($$values ('Charbon', '2 sacs', null::text, %L, %L)$$, current_setting('test.bob_id'), current_setting('test.bob_id')),
  'add_item crée l''élément au nom de l''appelant avec ses participants, note vide ramenée à null'
);
select is(
  (select count(*)::int from public.items where title in ('Croisé', 'Intrus')),
  0,
  'un add_item refusé ne laisse aucun élément partiel'
);

select * from finish();
rollback;
