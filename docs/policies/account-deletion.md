# Account deletion checklist

For step 39's `delete-account` function. Order matters: files first, then the auth user.

## Storage (use the Storage API, not SQL), everything under `{user_id}/`
- [ ] `route-photos`
- [ ] `review-videos`
- [ ] `wingspan-tmp`
- [ ] `pose-data` (when it exists)
- [ ] `feedback-screenshots` (when it exists)

## Worker (Modal)
- [ ] No files in Volumes (there should be none)
- [ ] Cancel queued or running jobs

## Tables
Deleting the auth user cascades to `profiles`, and from there to these. Add each new table with `on delete cascade`.
- [ ] `body_profiles`
- [ ] `ai_consents`
- [ ] `jobs`
- [ ] Later: `route_scans`, `technique_reviews`, `feedback_ratings`, `app_feedback`

## Other vendors
- [ ] PostHog: delete the person and their events
- [ ] Sentry: nothing to do if reports carry no user id or personal data (check this)
- [ ] Anthropic and Modal: copies expire on their schedules (`data-map.md`)

## Check
- [ ] A test account with data leaves no rows and no objects behind
- [ ] 🔷 Is it acceptable that vendor backups and logs expire later, and how must we say so?
