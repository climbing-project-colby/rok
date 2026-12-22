# Step 35: Review results

**Phase:** 1 · **Depends on:** 34 · **Branch:** `feat/review-results`

## Goal
The results screen asks the optional "What stopped you?" (D43), plays the video with a toggleable skeleton overlay synced to playback, and shows, in order: what went well, one main fix with its evidence (time, highlighted limb, what was seen, short cue) that seeks the video, one drill, a collapsed "More from this climb" with up to two more moments (D44), and pillar bands with facts (no scores, D41).

## Read first
- `CLAUDE.md`
- `docs/features/technique-review.md` (step 5)
- `docs/design/screens.md` (row 14), `docs/design/design-system.md` (Overlay palette, Principles)
- `docs/architecture/conventions.md` (Video time, Pose keypoints, schema_version)

## In scope
- `app/review/[id]/index.tsx`: expo-video player; `Skeleton` overlay (white, 70% opacity) synced to current time from the pose file; toggle.
- `StoppedByQuestion` (Pumped, Slipped, Not sure of the beta, Nervous, Too far, I topped it; skippable; saves `stopped_by`). `PillarBand` rows (band + one visible fact, or "Not measured yet"; no score, no single overall grade). `MomentCard` (timestamp, limb, one sentence of what was seen, cue; "Show me" seeks the video; ghost comes in 36). Win first, then the main fix, drill card, collapsed extra moments. A "not visible" moment says which limb Rok couldn't see.
- Unknown `schema_version` → "update the app" state. All four AI states.

## Out of scope
- Ghost (36). Ratings (37).

## Prompt
> Do step 35 (`docs/plan/steps/35-review-results.md`). Read the docs it lists. Build the review results screen: the optional "What stopped you?" question, video with a playback-synced skeleton overlay and toggle, what went well, one main-fix `MomentCard` with its evidence that seeks the video, the drill, a collapsed "More from this climb" with up to two more moments, and five `PillarBand` rows (band + fact, no scores). Handle schema version mismatch and all AI states. Give me a phone checklist.

## Expected files
- `app/review/[id]/index.tsx`, `src/components/overlay/Skeleton.tsx`, `src/components/ui/{PillarBand,MomentCard,StoppedByQuestion}.tsx`, `src/features/techniqueReview/usePoseTrack.ts`

## Done when
- [ ] Skeleton stays aligned while scrubbing on iPhone Safari and Expo Go
- [ ] No score out of 100 and no single overall grade anywhere (D41)
- [ ] Extra moments are collapsed by default and the question can be skipped
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
