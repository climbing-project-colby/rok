-- Upgrade prompt 7: adults-only Phase 1 (D48), AI-vendor consent (D50), no injuries (D49).
-- Uploads and jobs are refused HERE, by the database, so no client can skip the rules.
-- Source of truth: docs/architecture/data-model.md. Step 18 adds the job pipeline on top.

-- ---------------------------------------------------------------------------
-- Injuries are not collected (D49). Refuses to run if anyone has typed something,
-- so this can never silently destroy data.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from public.body_profiles where injuries is not null) then
    raise exception 'body_profiles.injuries holds data: stop and decide what to do with it first';
  end if;
end $$;

alter table public.body_profiles drop column injuries;

-- ---------------------------------------------------------------------------
-- Adults only during Phase 1 (D48). One setting: change the number here (in a new
-- migration), or drop the trigger, when teens are admitted.
-- ---------------------------------------------------------------------------
create function public.minimum_age()
returns int
language sql
stable
set search_path = ''
as $$ select 18 $$;

-- Only the month and year are stored, so someone could have been born on the last day of
-- their birth month. Counting from a month ago admits people only once they must be old
-- enough (D58). Used by the gate and by can_upload, so the two can't disagree.
create function public.meets_minimum_age(p_birth_year int, p_birth_month int, p_on date default current_date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.age_from_birth(p_birth_year, p_birth_month, (p_on - interval '1 month')::date)
    >= public.minimum_age()
$$;

-- Separate from profiles_guard so it is easy to remove.
create function public.profiles_minimum_age()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.meets_minimum_age(new.birth_year, new.birth_month) then
    raise exception 'this test is for adults' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger profiles_minimum_age
  before insert or update of birth_year, birth_month on public.profiles
  for each row execute function public.profiles_minimum_age();

-- ---------------------------------------------------------------------------
-- AI-vendor consent (D50). Separate from the terms and the training opt-in.
-- One row per vendor per yes. Rows are never edited or deleted by clients, except to
-- withdraw, so there is a record of what was agreed and when.
-- ---------------------------------------------------------------------------
-- Raise the version when what is sent, why, or who receives it changes: everyone is
-- then asked again. Vendors must match the names on the consent screen.
create function public.ai_consent_version()
returns int language sql stable set search_path = ''
as $$ select 1 $$;

create function public.ai_consent_vendors()
returns text[] language sql stable set search_path = ''
as $$ select array['Modal', 'Anthropic'] $$;

create table public.ai_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'ai_processing' check (kind = 'ai_processing'),
  version int not null check (version > 0),
  vendor text not null check (vendor in ('Modal', 'Anthropic')),
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create index ai_consents_user on public.ai_consents (user_id);

alter table public.ai_consents enable row level security;

revoke all on public.ai_consents from anon, authenticated;
grant select on public.ai_consents to authenticated;
-- Column grants: a client can't choose granted_at, or rewrite what it agreed to.
grant insert (user_id, kind, version, vendor) on public.ai_consents to authenticated;
grant update (withdrawn_at) on public.ai_consents to authenticated;
grant all on public.ai_consents to service_role;

create policy "ai_consents: owner can read"
  on public.ai_consents for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "ai_consents: owner can insert"
  on public.ai_consents for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "ai_consents: owner can withdraw"
  on public.ai_consents for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Withdrawal is one-way and timed by the server. To say yes again, insert a new row.
create function public.ai_consents_withdraw_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.withdrawn_at is not null then
    raise exception 'a withdrawn consent cannot be changed' using errcode = 'check_violation';
  end if;
  if new.withdrawn_at is not null then
    new.withdrawn_at := now();
  end if;
  return new;
end;
$$;

create trigger ai_consents_withdraw_only
  before update on public.ai_consents
  for each row execute function public.ai_consents_withdraw_only();

-- True only when every vendor has a current, unwithdrawn yes. Runs as the caller, so RLS
-- means a user can only ever get "true" about themselves.
create function public.has_ai_consent(p_user uuid, p_kind text default 'ai_processing')
returns boolean
language sql
stable
set search_path = ''
as $$
  select not exists (
    select 1 from unnest(public.ai_consent_vendors()) as needed (vendor)
    where not exists (
      select 1 from public.ai_consents c
      where c.user_id = p_user
        and c.kind = p_kind
        and c.vendor = needed.vendor
        and c.version = public.ai_consent_version()
        and c.withdrawn_at is null
    )
  )
$$;

-- The one rule for "may this user send us media or start a job?".
create function public.can_upload(p_user uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user
      and public.meets_minimum_age(p.birth_year, p.birth_month)
  ) and public.has_ai_consent(p_user)
$$;

-- ---------------------------------------------------------------------------
-- jobs: only what the consent rule needs to exist. Clients can create and read their
-- own jobs; status and progress are the server's. Realtime and the pipeline: step 18.
-- ---------------------------------------------------------------------------
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('route_scan', 'technique_review', 'wingspan_estimate')),
  target_id uuid,
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'done', 'failed')),
  progress int not null default 0 check (progress between 0 and 100),
  stage text,
  error text, -- user-safe code, never a stack trace
  gpu_seconds numeric,
  llm_tokens int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jobs_user on public.jobs (user_id);

alter table public.jobs enable row level security;

revoke all on public.jobs from anon, authenticated;
grant select on public.jobs to authenticated;
grant insert (id, user_id, kind, target_id) on public.jobs to authenticated;
grant all on public.jobs to service_role;

create policy "jobs: owner can read"
  on public.jobs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "jobs: owner can insert with consent"
  on public.jobs for insert to authenticated
  with check ((select auth.uid()) = user_id and public.can_upload(user_id));

create trigger jobs_set_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Upload buckets. Private, and paths start with the owner's id: {user_id}/{entity}/{file}.
-- No update policy, so a file can't be overwritten.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('route-photos', 'route-photos', false),
  ('review-videos', 'review-videos', false),
  ('wingspan-tmp', 'wingspan-tmp', false)
on conflict (id) do nothing;

create policy "media: owner can upload with consent"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('route-photos', 'review-videos', 'wingspan-tmp')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.can_upload((select auth.uid()))
  );

-- Reading and deleting your own files never needs consent: withdrawing must not trap them.
create policy "media: owner can read"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('route-photos', 'review-videos', 'wingspan-tmp')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "media: owner can delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('route-photos', 'review-videos', 'wingspan-tmp')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
