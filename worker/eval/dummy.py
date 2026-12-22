"""A made-up suite, so the harness itself can be tested in CI with no media."""

from pathlib import Path

from eval.base import Case, Evaluator


def score(case: Case, folder: Path) -> dict[str, float]:
    found = set(case.labels["found"])
    truth = set(case.labels["truth"])
    return {
        "recall": len(found & truth) / len(truth),
        "false_positives": float(len(found - truth)),
    }


dummy = Evaluator("dummy", score)
