# Eval harness

Scores a test set and prints a table for a PR, before and after any model or prompt change.

```powershell
cd worker
uv run python -m eval.run --suite dummy                      # made-up data, checks the harness
uv run python -m eval.run --suite holds --data C:\rok-eval   # real suites, from step 22 on
```

## Test sets live outside the repo

Set `ROK_EVAL_DATA` or pass `--data`. The harness refuses a folder inside the repo. **Media is
never committed.** A manifest with labels may be, if it holds no personal data.

```
C:\rok-eval\
  holds\
    manifest.json
    wall-001.jpg
```

## Manifest

```json
{
  "schema_version": 1,
  "suite": "holds",
  "cases": [{ "id": "wall-001", "media": "wall-001.jpg", "labels": {} }]
}
```

`suite` must match the folder name. `media` is relative to the manifest. What goes in `labels`
is up to each evaluator, and its step documents it.

## Adding a suite

Write `score(case, folder) -> {"metric": number}` and register an `Evaluator` in `run.py`.
The harness reports the median, the range and the sample size for each metric.
