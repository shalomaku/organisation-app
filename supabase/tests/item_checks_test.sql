begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

-- Alice et Bob membres du même événement. Alice participe au Pain et à la
-- Glacière, Bob au Pain seulement. Eve n'est membre de rien.
insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', 'alice@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', 'bob@test.local'),
  ('00000000-0000-0000-0000-00000000000e', 'authenticated', 'authenticated', 'eve@test.local');

insert into public.events (id, name, starts_on, hue, emoji) values
  ('10000000-0000-0000-0000-000000000001', 'Week-end', '2027-01-10', 245, '🏔️');

insert into public.participants (id, event_id, name, color) values
  ('20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001', 'Alice', 0),
  ('20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-000000000001', 'Bob', 1);

insert into public.event_members (event_id, user_id, participant_id) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-0000000000a1'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '20000000-0000-0000-0000-0000000000b1');

insert into public.items (id, event_id, title, created_by) values
  ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Pain', '20000000-0000-0000-0000-0000000000a1'),
  ('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Glacière', '20000000-0000-0000-0000-0000000000a1'),
  ('40000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Enceinte', '20000000-0000-0000-0000-0000000000a1');

insert into public.item_assignees (item_id, participant_id, event_id) values
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-000000000001');

set local role authenticated;

-- Alice coche sa part -----------------------------------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select lives_ok(
  $$insert into public.item_checks (item_id, participant_id, event_id) values
    ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001')$$,
  'Alice coche sa part du Pain'
);
select throws_ok(
  $$insert into public.item_checks (item_id, participant_id, event_id) values
    ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-0000000000b1', '10000000-0000-0000-0000-000000000001')$$,
  '42501', null, 'Alice ne coche pas la part de Bob'
);
select throws_ok(
  $$insert into public.item_checks (item_id, participant_id, event_id) values
    ('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001')$$,
  '23503', null, 'Alice ne coche pas un élément auquel elle ne participe pas'
);
select is((select count(*)::int from public.item_checks), 1, 'Alice voit sa coche');

-- Bob ne voit ni ne retire la coche d'Alice -----------------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select is((select count(*)::int from public.item_checks), 0, 'Bob ne voit pas la coche d''Alice');
delete from public.item_checks where item_id = '40000000-0000-0000-0000-000000000001';

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
select is((select count(*)::int from public.item_checks), 1, 'la suppression de Bob n''a pas touché la coche d''Alice');

-- Eve, non-membre ----------------------------------------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);
select is((select count(*)::int from public.item_checks), 0, 'Eve ne voit aucune coche');

-- Alice décoche, puis se retire d'un élément coché ---------------------------------

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
insert into public.item_checks (item_id, participant_id, event_id) values
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-0000000000a1', '10000000-0000-0000-0000-000000000001');
delete from public.item_checks where item_id = '40000000-0000-0000-0000-000000000001';
select is(
  (select array_agg(item_id::text) from public.item_checks),
  array['40000000-0000-0000-0000-000000000002'],
  'Alice décoche le Pain'
);
delete from public.item_assignees
  where item_id = '40000000-0000-0000-0000-000000000002' and participant_id = '20000000-0000-0000-0000-0000000000a1';
select is((select count(*)::int from public.item_checks), 0, 'se retirer de la Glacière efface sa coche');

select * from finish();
rollback;
