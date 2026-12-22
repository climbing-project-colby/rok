# Step 24: Spike: pose model

**Phase:** 0.5 · **Depends on:** 21 · **Branch:** `ai/spike-pose` · 👤 needs ~20 real climbing videos

## Goal
Pick the pose model (RTMPose with 26 points / ViTPose / MediaPipe Pose as a baseline; YOLO-pose is out for its license, D46) based on measured accuracy on climbing footage, and ship `worker/pose/estimate.py` + `smooth.py` with it. Record the choice in `decisions.md` (G12b).

## Read first
- `CLAUDE.md`
- `docs/ai/pose-and-technique.md`
- `docs/ai/evaluation.md`
- `docs/architecture/conventions.md` (Pose keypoints, Video time)
- `docs/product/decisions.md` (D46, D47)

## In scope
- Notebook comparing candidates on the videos: visible hand and foot accuracy, keypoint dropout in hard positions (limbs behind body, inverted, heel hooks), left/right swaps, jitter, speed at 10–15 fps on GPU, and the license of the code, weights and training data. Report slab, vertical and steep separately.
- Results table + recommendation → developer confirms → `decisions.md` Spike results.
- `worker/pose/estimate.py` (ffmpeg transcode to 720p, apply trim, sample at fixed fps, normalized output with feet, 26 points or more, D47), `worker/pose/smooth.py` (temporal smoothing).
- `pose_track` schema output (versioned, with model and skeleton names); smoothing that respects confidence and never fills a long gap; unit tests with synthetic tracks.

## Out of scope
- Hold contacts and metrics (25). Job handler (34).

## Prompt
> Do step 24 (`docs/plan/steps/24-spike-pose-model.md`). Read the docs it lists. Compare the pose-model candidates (RTMPose 26-point, ViTPose, MediaPipe baseline) on my climbing videos in a notebook (hand and foot accuracy, dropout in hard positions, swaps, jitter, speed, and code/weights/data licenses, by wall angle), summarize in a table, and recommend one. After I confirm, record it in `decisions.md` and implement `worker/pose/estimate.py` and `smooth.py` producing the versioned `pose_track` schema with feet (D47). Give me commands and a checklist.

## Expected files
- `worker/notebooks/pose_compare.ipynb`, `worker/pose/{estimate,smooth}.py`, tests
- `docs/product/decisions.md` (G12b result)

## Done when
- [ ] Decision confirmed by the developer and recorded
- [ ] Pose track for a 60 s clip produced well within the 90 s review budget
- [ ] Standard definition of done in `docs/dev/testing.md`
- [ ] `BUILD_PLAN.md` status ticked and `CLAUDE.md` "Current status" updated
