# Data model (Supabase / Postgres)

> Read this for any migration, RLS, storage, or query step. This is the **target** schema; each table is created in the plan step that first needs it. Columns marked `-- ➕` were added in the docs audit (see `docs/product/decisions.md`). Changes from the Dec 22, 2026 research decisions (D41–D54) are marked with their decision.

```sql
profiles (
  id uuid pk references auth.users,
  display_name text,
  units text default 'imperial',            -- 'imperial' | 'metric'; client sets from locale (C7)
  experience text,                          -- 'new' | '1-3y' | '3y+' (G10a)
  max_grade text,                           -- 'V0'..'V10' | 'V11+' (G10b)
  styles jsonb,                             -- {strengths: [], weaknesses: []} (G9)
  goals text[],
  dominant_hand text,
  home_location_id uuid references locations, -- ➕ G6
  birth_year int not null,                  -- age gate; never displayed
  birth_month int not null check (birth_month between 1 and 12), -- ➕ G2a
  guardian_email text,                      -- required if under 18 (unused in Phase 1: adults only, D48)
  guardian_consent_at timestamptz,          -- null → minor account stays limited (G2c, deferred by D48)
  training_data_opt_in boolean default false, -- forced false for under-18s
  review_email_opt_in boolean default false, -- one email when a review is ready (D52)
  video_retention text default '30d'        -- ➕ G3b
    check (video_retention in ('30d','keep','delete_now')), -- minors: never 'keep'
  disclaimer_accepted_at timestamptz,       -- ➕ G3a
  terms_accepted_at timestamptz,            -- ➕ G3a
  onboarding_completed_at timestamptz,
  created_at timestamptz default now()
)

-- Sensitive body data kept in a separate table with stricter access
body_profiles (
  user_id uuid pk references profiles,
  height_cm numeric not null,
  wingspan_cm numeric,                      -- null → assume = height
  wingspan_source text default 'default'    -- 'photo' | 'manual' | 'default'
    check (wingspan_source in ('photo','manual','default')),
  wingspan_confidence numeric,              -- 0–1, photo estimates only
  -- injuries removed (D49): 20261222120000_ai_consent.sql drops it, and stops if it holds data.
  updated_at timestamptz default now()
)

-- Separate AI-vendor consent (D50). Owner-read only; clients may add a yes or withdraw one, nothing else.
-- Uploads and jobs need a current, unwithdrawn row for EVERY vendor (Modal and Anthropic), checked by
-- can_upload(uid). Built in 20261222120000_ai_consent.sql, with jobs and the three upload buckets.
ai_consents (id uuid pk, user_id uuid references profiles, kind 'ai_processing', version int,
             vendor text, granted_at timestamptz, withdrawn_at timestamptz)

locations (id, name, kind 'gym', city, default_wall_height_cm int default 430, created_at)
-- partner gym is seeded in supabase/seed.sql

jobs (
  id uuid pk, user_id uuid, kind text check (kind in ('route_scan','technique_review','wingspan_estimate')),
  target_id uuid,                           -- route_scans.id | technique_reviews.id | body_profiles.user_id (G1b)
  status text check (status in ('queued','processing','done','failed')),
  progress int default 0, stage text, error text,   -- error = user-safe code, never a stack trace
  gpu_seconds numeric,                      -- ➕ G1a
  llm_tokens int,                           -- ➕ G1a
  created_at, updated_at
)

route_scans (
  id uuid pk,                               -- generated on device
  user_id uuid, location_id uuid,
  photo_path text, width int, height int,
  wall_height_cm int,
  holds jsonb,                              -- [{id, polygon, center, bbox, color, type_guess, confidence}] (C9)
  route_hold_ids text[],                    -- user-confirmed route holds
  start_hold_ids text[], top_hold_id text,
  sequences jsonb,                          -- [{label, moves:[{limb, from_hold, to_hold, pose, tip}]}] (C9)
  status text, created_at timestamptz
  -- rating columns removed: ratings live in feedback_ratings (C6)
)

technique_reviews (
  id uuid pk,
  user_id uuid, route_scan_id uuid null,
  video_path text,                          -- raw video: auto-deleted after 30 days (per video_retention)
  video_deleted_at timestamptz,             -- ➕ G3b
  duration_s numeric, trim_start_s numeric, trim_end_s numeric,  -- raw ≤ 120 s, trim range ≤ 60 s (G7)
  pose_path text,                           -- pose_track file in storage: 26+ points with feet, versioned (D47)
  stopped_by text,                          -- optional "What stopped you?" answer (D43)
  events jsonb,                             -- measured events [{id, t, limb, kind, confidence, frames}] (D45); internal
  pillar_bands jsonb,                       -- {footwork: {band: 'working_on'|'solid'|'strong'|'not_measured', fact}} (D41)
  feedback jsonb,                           -- {win, main_fix:{card_id, event_ids, t, limb, seen, cue}, more:[≤2], drill} (D44, D45)
  -- no 0–100 scores anywhere (D41); raw metrics stay internal to the worker and eval
  status text, created_at timestamptz
)

feedback_ratings (id, user_id, target_kind, target_id, item_key, thumbs smallint, reason text, created_at)
-- thumbs = climber satisfaction. The main quality measure is setter acceptance per claim (D54),
-- stored by the setter review queue (planned, upgrade prompt 11).
app_feedback (id, user_id, message, screenshot_path, app_version, platform, created_at)
```

## Security

- **Row Level Security on every table. Never disable RLS.** Every new table ships with policies **and** a pgTAP test proving another user can't read it.
- **All user content is private by default**, readable only by its owner.
- `body_profiles` is readable only by its owner and the AI worker's service role.
- **Age checks are server-side** (RLS / Edge Function), not just in the UI. **Phase 1 refuses under-18 profiles** (D48) through one setting that's easy to remove later. When minors are admitted: minors without `guardian_consent_at` cannot insert `jobs` or upload to storage (G2c).
- **AI consent is server-side** (D50): `jobs` inserts and media uploads require a current `ai_consents` row for that kind. `training_data_opt_in` is forced false and `video_retention='keep'` is rejected for under-18s.

## Storage

Paths: `{bucket}/{user_id}/{entity_id}/{file}`, protected per user.

| Bucket | Contents | Retention |
|---|---|---|
| `route-photos` | Route Reader photos (max 2048 px, location metadata stripped) | Kept for now; deletion date pending (P1 in `decisions.md`) |
| `review-videos` | Raw climbing videos | 30 days by default, per `video_retention` |
| `wingspan-tmp` | Arms-out photos | Deleted right after measuring; pg_cron sweeps anything older than **1 hour** |
| `pose-data` | Pose keypoint files | Kept for now; deletion date pending (P1) |
| `feedback-screenshots` ➕ | `app_feedback` screenshots (G5) | Kept |

## Scheduled jobs (pg_cron, decision G4)

- Every 15 min: delete `wingspan-tmp` objects older than 1 hour.
- Daily: delete raw videos older than 30 days where `video_retention = '30d'`; set `video_deleted_at`. Pose data and feedback are kept.
