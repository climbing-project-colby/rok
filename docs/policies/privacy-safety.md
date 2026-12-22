# Privacy, safety, and trust

> Read this for any step that touches body data, media, minors, analytics, LLM input, or deletion. These rules are non-negotiable.

## Body data
- **Body data is sensitive.** Collect only what's useful. **Weight is not collected at all** (don't add a field for it). **Injuries are not collected in Phase 1** (D49).
- Body data (`body_profiles`, birth month/year, wingspan photos) is never shown publicly, **never logged, never sent to analytics or Sentry breadcrumbs**, and goes to the LLM **only when relevant** (height/wingspan when a fault card needs them) and only after AI consent (D50).

## Media
- **Videos show people's bodies and faces.** Private by default. Raw videos are auto-deleted after **30 days** (pose data and feedback are kept), with a user setting to keep longer or delete immediately (`profiles.video_retention`). Other people in the frame: the recording guide asks users to film only themselves.
- **Wingspan photos are never kept.** They're uploaded to a short-lived private path (`wingspan-tmp`), measured, then **deleted immediately** (plus a pg_cron job that deletes anything left in that path after 1 hour as a safety net). Never used for training, even with opt-in. The result screen says: "Your photo has been deleted. We only kept the measurement."
- **Strip location metadata** from all uploaded media.
- Never commit media of real people to the repo (test fixtures are synthetic).

## AI vendor consent (D50)
- **No photo, video or body measurement reaches a third-party AI vendor without a stored, current yes.** The consent is separate from the terms and the training opt-in. It names the vendor, says what is sent, why and how long it's kept, and how to change your mind. "Not now" keeps the rest of the app usable.
- The database refuses uploads and jobs when consent is missing, withdrawn or an old version (`ai_consents`, `data-model.md`). A hidden button is not enough.
- Withdrawal lives in Profile → Privacy and data, with a plain sentence on what stops.
- *Lawyer to confirm:* whether Modal (which runs our own models) counts as an AI vendor. Until then, the consent names it.

## Coaching
- **No body shaming, no weight advice.** It's in the LLM system prompt and covered by tests (`docs/ai/llm-coaching.md`).
- Beta is always **"suggested,"** never "optimal / best / correct." The ghost is "One to try", never "better" (D53).
- Coaching comes only from setter-approved fault cards (D45); it never infers fear, strength or effort from video.
- **Injury disclaimer:** a one-time acknowledgment in onboarding ("Climbing has risk. Suggestions are guidance, not guarantees. Climb within your limits"), stored as `disclaimer_accepted_at`, plus a small "suggested" label on all beta.

## Accounts
- **Account and data deletion** in-app (Apple requires it, and it's the right thing to do). Deletes profile, body profile, consent records, all scans/reviews/ratings, all storage objects, and worker copies.
- **Deletion dates:** raw video 30 days (above); pose data and route photos are pending (P1 in `decisions.md`, proposed 12 months after last activity).
- **Privacy policy + terms** linked at sign-up (required for TestFlight/App Store, so write simple ones in Phase 1). Acceptance stored as `terms_accepted_at`.

## Age and minors
- **Phase 1 (D48): invited US adults aged 18 and over only.** Under-18 sign-ups are refused server-side through one setting that's easy to change later. The teen rules below apply only after a lawyer review admits teens (step 15 is paused until then).
- **Minimum age 13** (after Phase 1). Sign-up asks **birth month + year**; age is computed conservatively from the 1st of the month (decision G2a). Under-13s are blocked, which keeps the app outside COPPA. **Checked server-side** (RLS / Edge Function), not just in the UI.
- **Ages 13–17 need parental/guardian consent:** a guardian email gets a consent link, and the account stays **limited** until it's confirmed. Limited = can finish onboarding and browse, **cannot upload photos or videos** (enforced by storage + `jobs` RLS) (G2c). For minors:
  - The training-data opt-in is **not offered** (always off).
  - Raw videos use the **30-day auto-delete with no "keep longer" option**.
  - No future social/public features without separate guardian consent.
  - Store `birth_year`, `birth_month`, `guardian_email`, and `guardian_consent_at` on the profile.
  - **Get a quick legal review of the consent flow and privacy policy before minors join the test** (rules vary by state and country, e.g. GDPR age-of-consent in the EU). *(Human gate before step 15 ships to testers.)*

## AI data use
- An **opt-in** checkbox during onboarding (adults only), off by default, explaining clearly how uploaded photos/videos would be used to improve the models.

## Secrets
- Only `EXPO_PUBLIC_*` values in the app (Supabase URL + anon key are fine because RLS is on). Service-role, Anthropic, and Modal keys live only in worker/Supabase secrets. Never commit `.env`. Never disable RLS.
