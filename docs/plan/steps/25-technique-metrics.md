# Step 25: Technique events, bands + key moments

**Phase:** 0.5 · **Depends on:** 24 · **Branch:** `ai/technique-metrics`

> **Rewritten Dec 22, 2026** for decisions D41–D45. Upgrade prompt 10 (part B) gives the detailed contact-timeline plan.

## Goal
From a pose track (and optionally holds), `worker/pose/contacts.py` builds a per-limb contact timeline that says "not visible" instead of guessing, `worker/technique/events.py` turns it into measured events with proof, and `worker/technique/bands.py` gives each pillar a band (**Working on**, **Solid**, **Strong** or **Not measured yet**) with the visible fact behind it. No 0–100 scores (D41).

## Read first
- `CLAUDE.md`
- `docs/ai/pose-and-technique.md` (pillars table, events, key moments)
- `docs/product/decisions.md` (D41–D45)
- `docs/architecture/conventions.md` (Video time, Limbs, Pose keypoints)

## In scope
- `contacts.py`: for each limb, the hold, start, end, and one of touching, moving or not visible. On and off thresholds and a minimum hold time. Uses holds from a linked scan or frame detection when available.
- `events.py`: foot reset, foot cut, long pause, bent arms during a pause (only when the camera can see the elbows), aborted reach, total time. Each event has an id, time, limb, confidence and the frames that prove it.
- `bands.py`: per pillar (Footwork, Body positioning, Arm efficiency, Flow & pacing, **Decisions**), a band and one plain-words fact from the events, with documented thresholds. Too little evidence → "Not measured yet". Raw numbers stay internal.
- Decisions pillar (D43): pauses and aborted reaches are inputs paired with the climber's "What stopped you?" answer; a pause alone is never a fault.
- Key-moment candidates (D44): one win, one main fix and up to two more, never two on the same move.
- `pillar_bands` and `events` schema output. Unit tests with synthetic pose tracks that trigger each event, plus hidden limbs, a left/right swap and a very short false contact.

## Not computed (D42)
Hip-to-wall distance from a rear view, over-gripping or grip force, effort, fear, or any 0–100 score.

## Out of scope
- Matching events to fault cards and LLM wording (26). Job handler (34).

## Prompt
> Do step 25 (`docs/plan/steps/25-technique-metrics.md`). Read the docs it lists. Build the per-limb contact timeline (touching, moving or not visible) in `worker/pose/contacts.py`, measured events with time, limb, confidence and proof frames in `worker/technique/events.py`, and pillar bands (Working on, Solid, Strong, Not measured yet) with one visible fact each in `bands.py`. No 0-100 scores, no hip-to-wall distance, over-gripping or effort. Rename Commitment to Decisions and never treat a pause alone as a fault. Write synthetic pose-track tests for every event, hidden limbs, a swap and a short false contact. Give me commands and a checklist.

## Expected files
- `worker/pose/contacts.py`, `worker/technique/{events,bands}.py`, tests

## Done when
- [ ] Each event has a synthetic test that triggers it, and a hidden limb yields "not visible", not a guess
- [ ] Each pillar's band moves in the expected direction in a test, and shows "Not measured yet" with too little evidence
- [ ] No 0–100 score is produced anywhere
- [ ] Moments are never on the same move
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
