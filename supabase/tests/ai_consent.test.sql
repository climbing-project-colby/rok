-- pgTAP: AI-vendor consent (D50), adults only (D48), jobs and upload buckets.
-- Runs in CI only (decision D2). Rolled back at the end.
begin;
select plan(22);

insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'adult-a@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'adult-b@test.local'),
  ('33333333-3333-4333-8333-333333333333', 'minor@test.local');

insert into public.profiles (id, birth_year, birth_month) values
  ('11111111-1111-4111-8111-111111111111', extract(year from now())::int - 30, 1),
  ('22222222-2222-4222-8222-222222222222', extract(year from now())::int - 30, 1);

select ok((select relrowsecurity from pg_class where oid = 'public.ai_consents'::regclass), 'RLS is on for ai_consents');
select ok((select relrowsecurity from pg_class where oid = 'public.jobs'::regclass), 'RLS is on for jobs');
select hasnt_column('public', 'body_profiles', 'injuries', 'injuries are not stored');

select ok(
  not public.meets_minimum_age(2008, 12, date '2026-12-31'),
  'not yet in the 18th birthday month: the birthday may still be ahead'
);
select ok(
  public.meets_minimum_age(2008, 12, date '2027-01-01'),
  'the month after, they are certainly 18'
);

-- An under-18 birth date is refused through the API (the same role PostgREST uses).
set local role authenticated;
set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}';
select throws_ok(
  $$ insert into public.profiles (id, birth_year, birth_month)
     values ('33333333-3333-4333-8333-333333333333', extract(year from now())::int - 15, 1) $$,
  '23514', null,
  'an under-18 birth date is refused'
);

-- User A
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}';

select throws_ok(
  $$ insert into public.jobs (user_id, kind) values ('11111111-1111-4111-8111-111111111111', 'route_scan') $$,
  '42501', null,
  'a job without consent is refused'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('review-videos', '11111111-1111-4111-8111-111111111111/r/v.mp4') $$,
  '42501', null,
  'an upload without consent is refused'
);

insert into public.ai_consents (user_id, version, vendor)
values ('11111111-1111-4111-8111-111111111111', 1, 'Modal');
select throws_ok(
  $$ insert into public.jobs (user_id, kind) values ('11111111-1111-4111-8111-111111111111', 'route_scan') $$,
  '42501', null,
  'consent for only one vendor is not enough'
);

insert into public.ai_consents (user_id, version, vendor)
values ('11111111-1111-4111-8111-111111111111', 0 + 2, 'Anthropic');
select throws_ok(
  $$ insert into public.jobs (user_id, kind) values ('11111111-1111-4111-8111-111111111111', 'route_scan') $$,
  '42501', null,
  'consent to a different version is refused'
);

insert into public.ai_consents (user_id, version, vendor)
values ('11111111-1111-4111-8111-111111111111', 1, 'Anthropic');
select lives_ok(
  $$ insert into public.jobs (user_id, kind) values ('11111111-1111-4111-8111-111111111111', 'route_scan') $$,
  'with a current yes for both vendors, a job is accepted'
);
select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('review-videos', '11111111-1111-4111-8111-111111111111/r/v.mp4') $$,
  'and so is an upload to their own folder'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('review-videos', '22222222-2222-4222-8222-222222222222/r/v.mp4') $$,
  '42501', null,
  'but not into someone else''s folder'
);
select throws_ok(
  $$ insert into public.jobs (user_id, kind, status) values ('11111111-1111-4111-8111-111111111111', 'route_scan', 'done') $$,
  '42501', null,
  'a client cannot set a job''s status'
);
select throws_ok(
  $$ update public.ai_consents set version = 5 $$,
  '42501', null,
  'a client cannot rewrite what was agreed'
);

-- User B sees none of A's rows.
set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}';
select is_empty($$ select 1 from public.ai_consents $$, 'B cannot read A''s consent record');
select is_empty($$ select 1 from public.jobs $$, 'B cannot read A''s jobs');
update public.ai_consents set withdrawn_at = now();

-- A: B's update changed nothing, then A withdraws.
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}';
select is_empty(
  $$ select 1 from public.ai_consents where withdrawn_at is not null $$,
  'B cannot withdraw A''s consent'
);

update public.ai_consents set withdrawn_at = now() where vendor = 'Anthropic' and version = 1;
select throws_ok(
  $$ insert into public.jobs (user_id, kind) values ('11111111-1111-4111-8111-111111111111', 'technique_review') $$,
  '42501', null,
  'withdrawal blocks new jobs'
);
select throws_ok(
  $$ update public.ai_consents set withdrawn_at = null where vendor = 'Anthropic' and version = 1 $$,
  '23514', null,
  'a withdrawal cannot be undone'
);
select isnt_empty(
  $$ select 1 from storage.objects where bucket_id = 'review-videos' $$,
  'after withdrawing, A can still see their files'
);

-- Signed out
set local role anon;
select throws_ok($$ select * from public.ai_consents $$, '42501', null, 'signed-out users cannot read consents');
reset role;

select * from finish();
rollback;
