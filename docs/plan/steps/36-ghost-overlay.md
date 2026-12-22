# Step 36: Ghost overlay ("Show me")

**Phase:** 1 · **Depends on:** 35, 11 · **Branch:** `feat/ghost-overlay`

## Goal
Tapping "Show me" on a moment pauses the video at that time and fades in a blue translucent ghost (D30) that animates from the user's actual pose to the pose the matched fault card suggests, with a "solid = you, ghost = One to try" legend (D53). Never "better".

## Read first
- `CLAUDE.md`
- `docs/ai/avatar.md` (Correction ghost)
- `docs/features/technique-review.md` (step 5)
- `docs/design/design-system.md` (Overlay palette: ghost = accent 55% + glow; Reduce Motion)

## In scope
- `src/avatar/corrections.ts`: apply a correction spec (or the worker's target pose) to the user's pose via IK; unit tests.
- `src/components/overlay/Ghost.tsx`: D30 blue gradient, 62% opacity, glow; animation from actual → suggested; legend "One to try".
- Reduce Motion: show end pose without animation.
- Works for the main fix and each extra moment.

## Out of scope
- 3D ghost (R1).

## Prompt
> Do step 36 (`docs/plan/steps/36-ghost-overlay.md`). Read the docs it lists. Implement correction application in `src/avatar/corrections.ts` (unit-tested, renderer-agnostic) and a `Ghost` overlay that animates from the user's pose to the suggested pose when "Show me" is tapped, with a "One to try" legend (never "better") and Reduce Motion support. Give me a phone checklist.

## Expected files
- `src/avatar/corrections.ts` + tests, `src/components/overlay/Ghost.tsx`, results screen updated

## Done when
- [ ] Ghost aligns with the user's body at the moment's timestamp on web and Expo Go
- [ ] Legend reads "One to try" (screen reader too); Reduce Motion respected
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
