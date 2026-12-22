# Step 26: Grounded coaching + safety suite

**Phase:** 0.5 · **Depends on:** 25 (and the fault card library, `shared/schemas/fault_card`) · **Branch:** `ai/llm-coaching` · 👤 setter approves fault cards and checks claims

> **Rewritten Dec 22, 2026** for decisions D44, D45, D49, D53 and D54. Upgrade prompts 8 (fault cards) and 11 (grounded coaching) give the detailed plan.

## Goal
`worker/coach/` turns measured events + setter-approved fault cards + level + the "What stopped you?" answer into validated `feedback` JSON (one win, one main fix, up to two more moments, one drill), where every sentence traces back to an event and an approved card. The coaching safety & tone suite passes 100% of hard checks.

## Read first
- `CLAUDE.md`
- `docs/ai/llm-coaching.md`
- `docs/policies/privacy-safety.md` (Body data, AI vendor consent, Coaching)
- `docs/ai/evaluation.md`
- `docs/product/decisions.md` (D44, D45, D49, D50, D53, D54)

## In scope
- `worker/coach/matcher.py` (plain code): events → candidate cards, applying exceptions, camera view, confidence and "not for" rules before the LLM sees anything. No match means no fix. Only cards with status `approved` reach climbers.
- `worker/coach/llm.py`: provider interface + Anthropic implementation. Input: candidate cards, events with times, level, "What stopped you?". No video frames. Output: strict JSON with card IDs, event IDs and short wording; it cannot add a fault, cue, drill, number or time. Record `llm_tokens`.
- Checker: rejects broken schema, unknown IDs, changed numbers or times, banned words. Retry once, then use the card's own text.
- Poor tracking: "We could not see this clearly" plus one filming tip.
- `worker/coach/prompts/`: system prompt with tone guide and guardrails; user free text passed as clearly delimited data.
- Body data sent only per policy (height/wingspan when a card needs them, after AI consent); never weight; no injuries field exists (D49).
- `worker/eval/coach/`: 40+ case golden set, hard checks (schema, 1 win, ≤1 main fix, ≤2 more, 1 drill with a fix, known IDs, unchanged numbers and times, banned words, no "optimal/best/correct beta", ghost never "better", pain in free text respected, no >2 V-grade required moves), soft LLM-as-judge rubric (≥ 90%, catches regressions only), and the scramble test.
- Setter acceptance (D54): record accept / edit / reject per claim; it's the main quality number.
- Unit tests for the matcher and the hard-check functions themselves.

## Out of scope
- Move tips for Route Reader (30). App UI (35). The setter queue UI (later, upgrade prompt 11).

## Prompt
> Do step 26 (`docs/plan/steps/26-llm-coaching.md`). Read the docs it lists. Build the plain-code matcher from events to approved fault cards, the swappable LLM interface with an Anthropic implementation that only picks card and event IDs and words them (no frames, no new faults, numbers or times), a checker with one retry and a card-text fallback, and the coaching safety & tone suite in `worker/eval/coach/` with all hard checks, the scramble test and an LLM-as-judge rubric. Include the adversarial cases (weight mention, sore finger, sore knee, far-above-grade, short climber, missing limbs, no fault found, prompt injection). Report suite results and setter acceptance. Give me commands and a checklist.

## Expected files
- `worker/coach/{llm,matcher,check,__init__}.py`, `worker/coach/prompts/*`, `worker/eval/coach/*`, tests

## Done when
- [ ] Hard checks pass 100%; soft checks ≥ 90%; the scramble test passes
- [ ] Every claim in a sample traces to an event and an approved card
- [ ] Setter acceptance reported on the checked claims (target ≥ 85% of at least 100 before automatic reviews)
- [ ] No API key outside Modal secrets / local `.env` (worker only)
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
