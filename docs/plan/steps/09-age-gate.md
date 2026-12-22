# Step 09: Age gate + terms

**Phase:** 0 · **Depends on:** 08 · **Branch:** `feat/age-gate`

## Goal
After first sign-in, the user enters birth month + year; **during Phase 1 anyone under 18 is refused server-side** (D48), and everyone else accepts privacy policy + terms before continuing. The minimum age is one setting, so the later rule (under-13 blocked, 13–17 limited) can return after a lawyer review.

## Read first
- `CLAUDE.md`
- `docs/policies/privacy-safety.md` (Age and minors, Accounts)
- `docs/features/onboarding-profile.md` (Sign-up flow)
- `docs/design/screens.md` (rows 2a, 2c)
- `docs/architecture/data-model.md` (profiles)
- `docs/product/decisions.md` (D48)

## In scope
- `app/(auth)/birth-date.tsx`: month + year pickers built from our components (no native pickers).
- Server-side creation of the `profiles` row via an Edge Function or RPC that computes age conservatively from the 1st of the birth month (decision G2a) and **rejects anyone under the minimum age, 18 in Phase 1** (D48), read from one setting. The client cannot insert a profile directly.
- "This test is for adults" screen (friendly, no data kept beyond what's needed).
- Shared `isMinor()` / `ageFromBirth()` helper with unit tests (boundary cases around the 13th and 18th birthday months).
- `app/(auth)/terms.tsx`: links to privacy policy + terms (placeholder pages/URLs), records `terms_accepted_at`.
- Route guard: unchanged for adults. No guardian placeholder in Phase 1 (step 15 is paused, D48).
- pgTAP: direct client insert or API call with an under-18 birth date fails.

> **Already built (upgrade prompt 7):** `minimum_age()`, `meets_minimum_age()` (D58: counts from the month after the birthday month, so the app's helper must match) and a trigger refusing under-18 profiles are in `20261222120000_ai_consent.sql`. Reuse them.

## Out of scope
- Guardian email + consent link (15). Onboarding (12–13).

## Prompt
> Do step 09 (`docs/plan/steps/09-age-gate.md`). Read the docs it lists. Build the birth month + year screen, a server-side profile-creation function that refuses anyone under 18 during Phase 1 (D48) using conservative month-based age and a single minimum-age setting, the "this test is for adults" screen, the terms acceptance screen, and route-guard updates. Add unit tests for the age helper and a pgTAP test that clients can't bypass the gate. Give me commands, files, and a checklist with test birth dates to try.

## Expected files
- `app/(auth)/birth-date.tsx`, `app/(auth)/blocked.tsx`, `app/(auth)/terms.tsx`
- `supabase/functions/create-profile/*` or `supabase/migrations/*_create_profile_rpc.sql`
- `src/lib/age.ts` + tests, `supabase/tests/age_gate.sql`

## Done when
- [ ] A 17-year-old birth date is refused even if the UI is bypassed (pgTAP / curl test), and so is a 12-year-old
- [ ] An 18-year-old (born in the first month that qualifies) continues to onboarding
- [ ] `terms_accepted_at` is set after acceptance
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
