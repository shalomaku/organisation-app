begin;
create extension if not exists pgtap with schema extensions;
select plan(28);

-- Jeu de données posé en superutilisateur : deux événements, Alice et Bob dans
-- le premier, Bob seul dans le second, Eve membre d'aucun.
insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', 'alice@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', 'bob@test.local'),
  ('00000000-0000-0000-0000-00000000000e', 'authenticated', 'authenticated', 'eve@test.local');

insert into public.events (id, name, starts_on, hue, emoji) values
  ('10000000-0000-0000-0000-000000000001', 'Week-end', '2027-01-10', 245, '🏔️'),
  ('10000000-0000-0000-0000-000000000002', 'Anniversaire', '2027-02-01', 10, '🎂');

insert into public.participants (id, event_id, name, color) values
  ('20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001', 'Alice', 0),
  ('20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-000000000001', 'Bob', 1),
  ('20000000-0000-0000-0000-0000000000b2', '10000000-0000-0000-0000-000000000002', 'Bob', 0);

insert into public.event_members (event_id, user_id, participant_id) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-0000000000a1'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '20000000-0000-0000-0000-0000000000b1'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b', '20000000-0000-0000-0000-0000000000b2');

insert into public.categories (id, event_id, name, color) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Boissons', 0),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Jeux', 0);

insert into public.items (id, event_id, category_id, title, created_by) values
  ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Pain', '20000000-0000-0000-0000-0000000000a1'),
  ('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', null, 'Bougies', '20000000-0000-0000-0000-0000000000b2');

insert into public.item_assignees (item_id, participant_id, event_id) values
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-000000000001');

-- anon : aucun accès ----------------------------------------------------------

set local role anon;
select throws_ok('select * from public.events', '42501', null, 'anon ne lit pas events');
select throws_ok('select * from public.items', '42501', null, 'anon ne lit pas items');
select throws_ok(
  $$insert into public.items (event_id, title, created_by) values ('10000000-0000-0000-0000-000000000001', 'x', '20000000-0000-0000-0000-0000000000a1')$$,
  '42501', null, 'anon n''écrit pas dans items'
);
reset role;

-- Eve, authentifiée mais non membre -------------------------------------------

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);

select is((select count(*)::int from public.events), 0, 'un non-membre ne lit aucun événement');
select is((select count(*)::int from public.items), 0, 'un non-membre ne lit aucun élément');
select is((select count(*)::int from public.participants), 0, 'un non-membre ne lit aucun participant');
select is((select count(*)::int from public.categories), 0, 'un non-membre ne lit aucune catégorie');
select is((select count(*)::int from public.item_assignees), 0, 'un non-membre ne lit aucune participation');

select lives_ok(
  $$update public.items set title = 'Volé' where id = '40000000-0000-0000-0000-000000000001'$$,
  'la modification d''un non-membre ne lève pas d''erreur'
);
select lives_ok(
  $$delete from public.items where id = '40000000-0000-0000-0000-000000000001'$$,
  'la suppression d''un non-membre ne lève pas d''erreur'
);
reset role;

select is(
  (select title from public.items where id = '40000000-0000-0000-0000-000000000001'),
  'Pain',
  'la modification et la suppression d''un non-membre n''ont aucun effet'
);

-- Alice, membre du premier événement ------------------------------------------

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select is((select count(*)::int from public.events), 1, 'un membre lit son seul événement');
select is(
  (select count(*)::int from public.items where event_id = '10000000-0000-0000-0000-000000000001'),
  1,
  'un membre lit les éléments de son événement'
);
select is(
  (select count(*)::int from public.items where event_id = '10000000-0000-0000-0000-000000000002'),
  0,
  'un membre ne lit rien d''un autre événement'
);

select lives_ok(
  $$insert into public.items (event_id, title, created_by) values ('10000000-0000-0000-0000-000000000001', 'Chips', '20000000-0000-0000-0000-0000000000a1')$$,
  'un membre ajoute un élément en son nom'
);
select lives_ok(
  $$update public.items set title = 'Chips salées' where title = 'Chips'$$,
  'un membre modifie un élément'
);
select is(
  (select count(*)::int from public.items where title = 'Chips salées'),
  1,
  'la modification est enregistrée'
);
select lives_ok(
  $$delete from public.items where title = 'Chips salées'$$,
  'un membre supprime un élément'
);
select is(
  (select count(*)::int from public.items where title like 'Chips%'),
  0,
  'la suppression est effective'
);

select throws_ok(
  $$insert into public.items (event_id, title, created_by) values ('10000000-0000-0000-0000-000000000001', 'Faux', '20000000-0000-0000-0000-0000000000b1')$$,
  '42501', null, 'un membre ne crée pas d''élément au nom d''un autre'
);
select throws_ok(
  $$insert into public.items (event_id, category_id, title, created_by) values ('10000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002', 'Croisé', '20000000-0000-0000-0000-0000000000a1')$$,
  '23503', null, 'un élément ne pointe pas vers la catégorie d''un autre événement'
);
select throws_ok(
  $$insert into public.item_assignees (item_id, participant_id, event_id) values ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000b2', '10000000-0000-0000-0000-000000000001')$$,
  '23503', null, 'un élément ne reçoit pas le participant d''un autre événement'
);
select throws_ok(
  $$insert into public.events (name, starts_on, hue, emoji) values ('Direct', '2027-01-01', 0, '🎉')$$,
  '42501', null, 'un membre ne crée pas d''événement sans passer par la RPC'
);
select throws_ok(
  $$update public.items set event_id = '10000000-0000-0000-0000-000000000002' where id = '40000000-0000-0000-0000-000000000001'$$,
  '42501', null, 'un élément ne change pas d''événement'
);
select throws_ok(
  $$insert into public.categories (event_id, name, color) values ('10000000-0000-0000-0000-000000000001', 'boissons', 1)$$,
  '23505', null, 'deux catégories d''un événement ne portent pas le même nom'
);

select lives_ok(
  $$delete from public.item_assignees where item_id = '40000000-0000-0000-0000-000000000001' and participant_id = '20000000-0000-0000-0000-0000000000b1'$$,
  'retirer une participation fonctionne sur une table publiée pour le temps réel'
);
select lives_ok(
  $$delete from public.categories where id = '30000000-0000-0000-0000-000000000001'$$,
  'un membre supprime une catégorie'
);
reset role;

select is(
  (select category_id from public.items where id = '40000000-0000-0000-0000-000000000001'),
  null,
  'supprimer une catégorie remet à null la catégorie de ses éléments sans les supprimer'
);

select * from finish();
rollback;
