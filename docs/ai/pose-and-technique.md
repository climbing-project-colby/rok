# AI: Pose estimation & technique metrics (video)

> Read this for steps 24, 25, 34, 35. Worker modules: `worker/pose/` (`estimate.py`, `smooth.py`, `contacts.py`), `worker/technique/` (`events.py`, `bands.py`). Decisions D41–D47 shape this doc.

- **Pose model:** an off-the-shelf 2D human pose model run frame by frame. Candidates: **RTMPose** (26-point body with feet), **ViTPose**, and **MediaPipe Pose** as a baseline, chosen by accuracy on climbing footage in spike step 24 (decision G12b). Each candidate's code, weights and training data must have licenses we can ship (D46); YOLO-pose is out for the same license reason as YOLO. Climbing is hard for pose models because of unusual positions and limbs hidden behind the body. Smooth the keypoints over time, respecting confidence, and never fill a long gap with an invented position.
- **Keypoints (D47):** a skeleton **with feet** (26 points or more, such as Halpe-26), `[x, y, confidence]` normalized, stored in `pose-data` as a versioned `pose_track` file with the sampling fps, `schema_version`, and the model and skeleton names. Replaces COCO-17, which stops at the ankle.
- **Sample** at ~10–15 frames per second (plenty for climbing, and much cheaper than 30–60).
- **Video prep:** server-side ffmpeg transcodes/downscales to 720p and applies the trim range.
- **Hold contact:** if a Route Reader scan is linked, or holds are detected in a video frame, work out *which hold each hand/foot is on* over time: touching, moving, or **not visible**. A hidden limb is reported as not visible, never guessed.

## From measurements to feedback (D45)

Code measures **events** from the pose track and contacts (foot reset, foot cut, long pause, bent arms during a pause when the camera can see them, aborted reach, total time). Each event has a time, a limb, a confidence and the frames that prove it. A **setter-approved fault library** (`shared/schemas/fault_card`) decides which events are faults, their exceptions, cue and drill. The LLM only picks and words cards (`llm-coaching.md`). The AI never finds faults on its own.

## Technique pillars (D41)

No pillar gets a score out of 100. Each shows a **band**, **Working on**, **Solid** or **Strong**, with the visible fact behind it ("Foot resets: about 2 per climb, was 4"), or **Not measured yet** when there isn't enough evidence. Raw numbers stay internal.

| Pillar | Signals measured (all visible on one phone video) |
|---|---|
| **Footwork** | Foot readjustments on a hold, "foot stabs" (repeated small foot movements), feet cutting loose on a move not meant as a swing |
| **Body positioning** | Chest square to the wall on a side reach, centre of mass relative to the feet (late weight shift). *Hip-to-wall distance is not measured from a rear view (D42); a side view may support it later.* |
| **Arm efficiency** | Time with clearly bent arms while still, only when the camera can see the elbows. *Over-gripping and effort are not measured (D42).* |
| **Flow & pacing** | Long pauses away from a rest, rhythm between moves, time on rest holds vs on the crux |
| **Decisions** (was Commitment, D43) | Aborted reaches and long pauses, **paired with the climber's answer to "What stopped you?"**. A pause is never a fault by itself. |

- **Key moments (D44):** one win, one main fix, and up to two more moments (shown behind "More from this climb"), picked to be **distinct** (never two on the same move).
- **Not computed:** hip-to-wall distance from a rear view, grip force or over-gripping, effort, fear, or any 0–100 score.
- **Latency target:** whole review < 90 s.
