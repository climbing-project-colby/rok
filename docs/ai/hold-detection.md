# AI: Hold detection

> Read this for steps 22 and 28. Worker module: `worker/holds/` (`detect.py`, `color.py`).

> General rule for all AI work: **don't try to train everything from scratch.** Use proven open models, fine-tune where needed, and use an LLM for language rather than writing coaching text with rules.

- **Model (D46):** a **permissively licensed** segmentation model. **RF-DETR-Seg** is the first candidate, compared with SAM 3 and with RF-DETR-Seg fine-tuned on public plus gym data. **Not Ultralytics YOLO** unless we buy its commercial license. Code, weights and data are license-checked separately (current license text, linked and dated); anything non-commercial or unclear is rejected.
- **Data:** start from public climbing-hold datasets (e.g. on Roboflow Universe, **check each license**), then add **200–500 labeled photos from the partner gym**. Label with Roboflow or CVAT. Split train and test **by wall and by day**, never by random photo, so the same holds never sit in both.
- **Output per hold:** polygon, center point, bounding box, **dominant color** (computed in a lighting-robust color space), confidence, and an optional type guess (jug/crimp/sloper/pinch/volume) for coaching language. Shape: `{id, polygon, center, bbox, color, type_guess, confidence}`, coordinates normalized 0–1 (`shared/schemas/holds`).
- **Target:** ≥ 90% of route holds detected on straight-on gym photos. Users fix the rest in the assisted step.
- **Latency target:** < 5 s in the cloud.
- Measured by hold-detection recall in `docs/ai/evaluation.md`.
