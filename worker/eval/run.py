"""Score test sets and print a table to paste into a PR.

uv run python -m eval.run --suite dummy
uv run python -m eval.run --suite holds --data C:\\rok-eval
"""

import argparse
import json
import os
import sys
from dataclasses import asdict
from pathlib import Path

from eval.base import Evaluator, Manifest, Metric, summarize
from eval.dummy import dummy

REPO = Path(__file__).resolve().parents[2]
DUMMY_DATA = Path(__file__).parent / "dummy_data"

# Register each real evaluator here as its step builds it (19, 22 to 26).
EVALUATORS: dict[str, Evaluator] = {"dummy": dummy}
PLANNED = {"holds": 22, "beta": 23, "pose": 24, "coach": 26, "wingspan": 19}


def data_root(suite: str, data: str | None) -> Path:
    if suite == "dummy":
        return DUMMY_DATA
    path = data or os.environ.get("ROK_EVAL_DATA")
    if not path:
        raise SystemExit("Pass --data or set ROK_EVAL_DATA to your test set folder.")
    root = Path(path).resolve()
    # Test media shows real walls and people. Inside the repo it could be committed.
    if root.is_relative_to(REPO):
        raise SystemExit(f"Keep test data outside the repo, not in {root}")
    return root


def run_suite(evaluator: Evaluator, root: Path) -> list[Metric]:
    folder = root / evaluator.name
    file = folder / "manifest.json"
    if not file.is_file():
        raise SystemExit(f"No manifest at {file}")
    manifest = Manifest.model_validate_json(file.read_text(encoding="utf-8"))
    if manifest.suite != evaluator.name or not manifest.cases:
        raise SystemExit(f"{file} needs suite '{evaluator.name}' and at least one case")
    return summarize([evaluator.score(case, folder) for case in manifest.cases])


def markdown(results: dict[str, list[Metric]]) -> str:
    lines = ["| Suite | Metric | Median | Range | n |", "|---|---|---|---|---|"]
    for suite, metrics in results.items():
        for m in metrics:
            span = f"{m.low:.3g} to {m.high:.3g}"
            lines.append(f"| {suite} | {m.name} | {m.median:.3g} | {span} | {m.n} |")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="eval.run", description="Score Rok's test sets.")
    parser.add_argument("--suite", required=True, choices=["all", "dummy", *PLANNED])
    parser.add_argument("--data", help="test set folder, outside the repo (or ROK_EVAL_DATA)")
    parser.add_argument("--json", type=Path, help="also write the numbers to this file")
    args = parser.parse_args(argv)

    # "all" means every real suite that exists. The made-up one only runs when asked for.
    names = [n for n in EVALUATORS if n != "dummy"] if args.suite == "all" else [args.suite]
    missing = [n for n in names if n not in EVALUATORS]
    if missing:
        sys.exit(f"No evaluator for '{missing[0]}' yet. Step {PLANNED[missing[0]]} adds it.")
    if not names:
        sys.exit("No real evaluators are registered yet.")

    results = {n: run_suite(EVALUATORS[n], data_root(n, args.data)) for n in names}
    print(markdown(results))
    if args.json:
        numbers = {suite: [asdict(m) for m in metrics] for suite, metrics in results.items()}
        args.json.write_text(json.dumps(numbers, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
