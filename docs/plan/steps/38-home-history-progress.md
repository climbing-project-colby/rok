# Step 38: Home history + progress charts

**Phase:** 1 · **Depends on:** 32, 35 · **Branch:** `feat/home-history`

## Goal
Home lists past route scans and reviews (thumbnail, date, type) with "Continue where you left off", and Profile shows each pillar's band and fact over time (no scores, D41).

## Read first
- `CLAUDE.md`
- `docs/design/design-system.md` (Navigation)
- `docs/design/screens.md` (rows 15–16)
- `docs/features/technique-review.md` (step 7)

## In scope
- `app/(tabs)/index.tsx`: paginated history (TanStack Query), thumbnails from signed URLs, tap to open; "Continue where you left off" for unfinished scans/reviews; a small tips card; empty state.
- Profile progress section: one row per pillar with its current band, one visible fact and how it changed ("Foot resets: about 2 per climb, was 4"), or "Not measured yet". No scores out of 100 (D41). Compare a climber only with themselves. Enable the Profile row.
- Videos past retention show a "video deleted, feedback kept" state.

## Out of scope
- Social/sharing.

## Prompt
> Do step 38 (`docs/plan/steps/38-home-history-progress.md`). Read the docs it lists. Build the Home history list with continue-where-you-left-off and an empty state, and a pillar-progress section in Profile with bands and facts, never scores (D41). Handle deleted videos gracefully. Give me a phone checklist.

## Expected files
- `app/(tabs)/index.tsx`, `src/features/history/*`, `src/features/progress/*`

## Done when
- [ ] History loads fast with 30+ items on a real phone
- [ ] Progress rows reflect new reviews, and no score out of 100 appears
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
