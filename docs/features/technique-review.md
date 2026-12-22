# Feature: Technique Review (video → analysis → ghost avatar)

> Read this for any Technique Review step. Related: `docs/ai/pose-and-technique.md`, `docs/ai/llm-coaching.md`, `docs/ai/avatar.md` (ghost), screens 11–14 in `docs/design/screens.md`. Decisions D41–D45, D50, D52–D54 shape this feature.

## User flow

1. **Record or upload** a video of one attempt. Recording guide: "Phone propped or held by a friend, whole wall in frame, ~3–5 m back, landscape or portrait both OK. Film only yourself." Raw video max **120 s** (decision G7).
2. **Trim** to the climb (start/end handles). Max **60 seconds** of trimmed range (keeps cost and processing time reasonable). Trim is metadata, not re-encoding.
3. Optionally **link to a Route Reader scan** of the same problem (enables "compare to suggested beta").
4. **AI consent** (D50): the first upload needs a separate, stored consent that names each vendor that receives the video. "Not now" keeps the rest of the app usable.
5. **Upload and processing** with a progress screen ("Tracking your movement… Finding key moments… Writing your feedback…"). Target < 90 s. **In-app notification** when done so they can keep climbing, plus **one opt-in email** when the review is ready (D52, amends C8; push is Phase 2).
6. **"What stopped you?"** (D43): before the feedback, one optional one-tap question: Pumped, Slipped, Not sure of the beta, Nervous, Too far, or I topped it. It can be skipped. The answer gives video events their context; a pause is never a fault by itself.
7. **Results screen** (D44), in this order:
   - The video with a **skeleton overlay** tracking their body (toggleable).
   - **What went well:** one win. Coaching that's only criticism makes people quit.
   - **Try this next:** one main fix, with its evidence: the timestamp, the limb highlighted on the frame, one sentence of what was seen, and one short cue (12 words or fewer). Every fix comes from a setter-approved fault card matched to a measured event (D45). With no match, there is no fix.
   - **"Show me"** jumps the video to that moment and fades in a **ghost avatar**: a translucent version of their own pose moving into the card's suggested position. Legend: **solid = you, ghost = One to try** (D53), never "better".
   - **One drill** for the main fix, low on the wall and on easy problems.
   - **More from this climb:** up to two more moments, collapsed by default.
   - **Technique bands** (D41): each pillar shows **Working on**, **Solid** or **Strong** with the visible fact behind it, or **Not measured yet**. No scores out of 100, no single overall grade.
   - When tracking was poor, the review says so ("We could not see this clearly") with one filming tip, and names any limb it couldn't see. That's a valid result, not an error.
8. **Rate each feedback point** 👍/👎 ("Was this right?"), stored in `feedback_ratings`. This is a **satisfaction** number; the main quality measure is the share of claims the setter accepts (D54).
9. **Progress over time:** the Profile shows each pillar's band and fact across sessions, never a score.

## Required states

Every AI screen handles: loading with real progress, low confidence (e.g. "We lost track of you halfway. Try filming from further back?"), failure with retry, and empty.
