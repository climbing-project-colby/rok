# Step 10: Spike: Skia vs SVG

**Phase:** 0 · **Depends on:** 03 · **Branch:** `chore/spike-overlay-renderer`

## Goal
Decide, with measurements from a real phone, whether overlays and the avatar are drawn with `@shopify/react-native-skia` or `react-native-svg`, and record the result in `docs/product/decisions.md` (G12a).

## Read first
- `CLAUDE.md`
- `docs/architecture/tech-stack.md` (Overlays/avatar row)
- `docs/ai/avatar.md`
- `docs/design/design-system.md` (Overlay palette)

## In scope
- A throwaway dev screen per library drawing over a sample wall photo: ~60 hold outlines, 12 numbered dots (circles + rounded squares), dashed + solid lines with dark outline/shadow, and a simple jointed figure animating at 60 fps.
- Measure on iPhone Safari (via HTTPS tunnel or Vercel preview) and Expo Go: first-load size/time on web (cold cache), animation smoothness, tap hit-testing on a hold.
- Write a short results table into `decisions.md` → Spike results, plus the recommendation. **Developer confirms** the choice.
- Remove the loser library and the spike screens after the decision (keep a note of numbers).

## Out of scope
- Real overlay components (built with features). The avatar body model (11).

## Prompt
> Do step 10 (`docs/plan/steps/10-spike-skia-vs-svg.md`). Read the docs it lists. Build two throwaway dev screens, one with Skia and one with react-native-svg, drawing the same overlay test scene over a sample photo plus an animated jointed figure. Tell me exactly how to measure first-load time and smoothness on my iPhone in Safari and in Expo Go, then summarize the results in a table and recommend one. Wait for my confirmation before recording it in `decisions.md` and removing the other library.

## Expected files
- `app/_dev/spike-skia.tsx`, `app/_dev/spike-svg.tsx` (temporary)
- `docs/product/decisions.md` (Spike results row)

## Results so far (2026-12-24)

| | SVG (`react-native-svg`) | Skia |
|---|---|---|
| Extra web download, gzip | under 0.01 MB | about 3.4 MB (CanvasKit 3.25 MB, plus its code) |
| Desktop Edge, 20 moving figures | holds the screen's refresh rate | holds the screen's refresh rate |
| Tap a hold | works (our own hit test) | works (same hit test) |
| Text on web | built in | needs a font file shipped with it |
| iPhone Safari | **not measured** | **not measured** |
| Expo Go | **not measured** | **not measured** |

For scale, the app's two main JavaScript files are about 0.64 MB gzip. **Provisional recommendation: SVG**, unless it drops frames on a phone where Skia doesn't. The desktop run can't separate them.

**To measure on a phone:**
1. `npx setup-skia-web public` (once), then `npx expo start --tunnel`.
2. Expo Go: scan the code, tap **Spike: SVG**, note fps and slowest frame at 1, 5 and 20 figures, tap a few holds. Repeat with **Spike: Skia**.
3. iPhone Safari: open `<tunnel address>/_dev/spike-svg`, then `/_dev/spike-skia`. The dev server's load time is not the real one; use the download sizes above.

## Done when
- [ ] Measurements recorded for both libraries on iPhone Safari + Expo Go
- [ ] Decision confirmed by the developer and recorded under G12a
- [ ] Unused library and spike screens removed
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
