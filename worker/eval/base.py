"""What every evaluator shares: a manifest of cases, and numbers with their spread."""

from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from statistics import median
from typing import Any

from pydantic import BaseModel, ConfigDict


class Case(BaseModel):
    """One test item. `media` is relative to the manifest's folder and never committed."""

    model_config = ConfigDict(extra="forbid")

    id: str
    media: str | None = None
    labels: dict[str, Any] = {}


class Manifest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: int = 1
    suite: str
    cases: list[Case]


@dataclass(frozen=True)
class Evaluator:
    """A suite: score one case, get named numbers back. `folder` is where its media lives."""

    name: str
    score: Callable[[Case, Path], dict[str, float]]


@dataclass(frozen=True)
class Metric:
    """Never a single number: the spread and the sample size travel with it."""

    name: str
    n: int
    median: float
    low: float
    high: float


def summarize(results: list[dict[str, float]]) -> list[Metric]:
    names = sorted({name for r in results for name in r})
    out = []
    for name in names:
        values = [r[name] for r in results if name in r]
        out.append(Metric(name, len(values), median(values), min(values), max(values)))
    return out
