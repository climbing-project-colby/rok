# Data map (Phase 1)

> Engineering record, not legal advice. 🔷 = a lawyer must confirm. Vendor terms were read on 2026-12-22; recheck before testers join.
> "Planned" means the code that stores or sends it isn't built yet.

## What we hold

| Item | Why | Where | Who receives it | Deleted |
|---|---|---|---|---|
| Email | Sign-in | Supabase Auth | Supabase | With the account |
| Birth month and year | Adults-only gate (D48) | `profiles` | Supabase | With the account |
| Name, level, styles, goals, gym | Personalization | `profiles` | Supabase | With the account |
| Height, wingspan | Reach in suggested beta | `body_profiles` | Supabase; Modal and Anthropic only when a tip needs them, after consent | With the account |
| AI consent record | Proof of what was agreed | `ai_consents` | Supabase | With the account |
| Route photo | Find holds (planned) | `route-photos` | Supabase, Modal | 🔷 Pending, P1 |
| Climb video | Review (planned) | `review-videos` | Supabase, Modal | 30 days by default (planned job, step 39) |
| Wingspan photo | Measure once (planned) | `wingspan-tmp` | Supabase, Modal | Right after measuring; sweep after 1 hour (planned) |
| Pose data (🔷 may be biometric) | Draw and measure technique (planned) | `pose-data` | Supabase, Modal | 🔷 Pending, P1. Face points are dropped before saving; no face matching |
| Measured events, "What stopped you?" | Pick a fault card (planned) | `technique_reviews` | Supabase, Anthropic | With the account |
| Job status | Progress | `jobs` | Supabase | With the account |
| Product events (no body data) | See where people drop off (step 40) | PostHog | PostHog | 🔷 Set a retention period at setup |
| Error reports (scrubbed) | Fix crashes (step 40) | Sentry | Sentry | Vendor plan default |

Not collected: weight, injuries (D49), GPS location.

## Vendors

| Vendor | Their retention | Trains on our data? | Where processed | DPA |
|---|---|---|---|---|
| Supabase | After deletion, within 30 days including backups; system logs up to 365 days | No explicit statement. Use is limited to providing the service | Database and backups stay in the chosen region; logs and support data may not | Yes |
| Modal (runs our models) | Function inputs and outputs up to 7 days; logs 1 to 30 days by plan; volumes until we delete them | Unknown | Storage and logs in the US; compute region selectable | Via their Trust Center |
| Anthropic (API) | Inputs and outputs within 30 days; flagged ones up to 2 years; backups not stated | No by default (commercial terms) | Unknown | Yes, part of the commercial terms |
| Sentry | Errors 90 days, logs and spans 30 days (Team plan); after deletion unknown | Unknown | US and other countries; no region choice found | Yes |
| PostHog | Events by plan (1 year free, 2 years paid); backups about 2 weeks (events) and 12 months (app data) | Unknown | US or EU, chosen at sign-up | Offered; their DPA and privacy pages could not be read |

Sources:
- Supabase: <https://supabase.com/legal/dpa>, <https://supabase.com/privacy>
- Modal: <https://modal.com/docs/guide/security>, <https://modal.com/docs/guide/data-residency>, <https://modal.com/legal/privacy-policy> (dated May 2023)
- Anthropic: <https://www.anthropic.com/legal/commercial-terms>, <https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data>, <https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training>
- Sentry: <https://sentry.io/legal/dpa/>, <https://docs.sentry.io/security-legal-pii/security/data-retention-periods/>
- PostHog: <https://posthog.com/docs/privacy/data-storage>, <https://posthog.com/pricing>

## Rules for the steps that build this
- The worker writes no climber media to Modal Volumes, which keep files until deleted.
- The worker checks consent again when a job starts: a job can be queued before a withdrawal.
